import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, Image, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import axios from "axios"
import Toast from "react-native-toast-message"
import { useRouter } from "expo-router"
import { getToken, getUser, setUser, clearStorage } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function Profile() {
  const router = useRouter()
  const [user, setUserState] = useState<any>(null)
  const [name, setName] = useState("")
  const [password, setPassword] = useState("")
  const [photo, setPhoto] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  useEffect(() => {
    const load = async () => {
      const u = await getUser()
      if (!u) { router.replace("/login"); return }
      setUserState(u)
      setName(u.name)
    }
    load()
  }, [])

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== "granted") { Toast.show({ type:"error", text1:"Izin galeri diperlukan" }); return }
    const result = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ImagePicker.MediaTypeOptions.Images, allowsEditing:true, aspect:[1,1], quality:0.8 })
    if (!result.canceled) setPhoto(result.assets[0])
  }

  const handleUpdate = async () => {
    setLoading(true)
    try {
      const token = await getToken()
      const formData = new FormData()
      formData.append("name", name)
      if (password) formData.append("password", password)
      if (photo) formData.append("photo", { uri:photo.uri, type:"image/jpeg", name:"photo.jpg" } as any)
      await axios.put(`${BASE_URL}/api/users/profile`, formData, {
        headers: { Authorization:`Bearer ${token}`, "Content-Type":"multipart/form-data" }
      })
      const profileRes = await axios.get(`${BASE_URL}/api/users/profile`, {
        headers: { Authorization:`Bearer ${token}` }
      })
      await setUser(profileRes.data)
      setUserState(profileRes.data)
      setPassword(""); setPhoto(null)
      Toast.show({ type:"success", text1:"Profile berhasil diupdate!" })
    } catch { Toast.show({ type:"error", text1:"Gagal update profile" }) }
    finally { setLoading(false) }
  }

  const handleLogout = async () => {
    if (!confirm("Yakin ingin keluar?")) return
    await clearStorage()
    router.replace("/login")
  }

  if (!user) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  const roleLabel = user.role === "super_admin" ? "SUPER ADMIN" : user.role === "admin" ? "ADMIN" : "USER MASYARAKAT"
  const roleColor = user.role === "super_admin" ? "#7C3AED" : user.role === "admin" ? R.main : "#059669"
  const roleBg    = user.role === "super_admin" ? "#EDE9FE" : user.role === "admin" ? R.light : "#D1FAE5"

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>

      <View style={styles.hero}>
        <TouchableOpacity onPress={pickPhoto} style={styles.avatarWrap}>
          {photo ? (
            <Image source={{ uri:photo.uri }} style={styles.avatar} />
          ) : user.photo ? (
            <Image source={{ uri:`${BASE_URL}/uploads/${user.photo}` }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarLetter}>{user.name?.charAt(0)?.toUpperCase()}</Text>
            </View>
          )}
          <View style={styles.cameraBtn}>
            <Ionicons name="camera" size={14} color={R.main} />
          </View>
        </TouchableOpacity>

        <Text style={styles.heroName}>{user.name}</Text>
        <Text style={styles.heroEmail}>{user.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor:roleBg }]}>
          <Text style={[styles.roleText, { color:roleColor }]}>{roleLabel}</Text>
        </View>

        <View style={styles.infoRow}>
          {[
            { label:"Role", value:user.role?.replace(/_/g," ") },
            { label:"Status", value:"Active" },
          ].map((item, i) => (
            <View key={i} style={styles.infoItem}>
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          ))}
        </View>
      </View>

      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.sectionBar} />
          <Text style={styles.cardTitle}>Edit Profile</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="person-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
            <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Nama lengkap" placeholderTextColor="#bca0a0" />
          </View>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Email</Text>
          <View style={[styles.inputWrap, { backgroundColor:"#f9f9f9" }]}>
            <Ionicons name="mail-outline" size={18} color="#ccc" style={{ marginRight:8 }} />
            <TextInput style={[styles.input, { color:"#9ca3af" }]} value={user.email} editable={false} />
          </View>
          <Text style={styles.hint}>Email tidak dapat diubah</Text>
        </View>

        <View style={styles.field}>
          <Text style={styles.label}>Password Baru</Text>
          <View style={styles.inputWrap}>
            <Ionicons name="lock-closed-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
            <TextInput style={[styles.input, { flex:1 }]} value={password} onChangeText={setPassword}
              placeholder="Kosongkan jika tidak ingin mengganti" placeholderTextColor="#bca0a0"
              secureTextEntry={!showPass} />
            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
              <Ionicons name={showPass ? "eye-off-outline":"eye-outline"} size={18} color={R.soft} />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.securityBox}>
          <Ionicons name="shield-checkmark-outline" size={14} color={R.main} />
          <Text style={styles.securityText}>Gunakan password minimal 8 karakter dengan kombinasi huruf dan angka.</Text>
        </View>

        <TouchableOpacity style={[styles.btn, loading && { opacity:.7 }]} onPress={handleUpdate} disabled={loading}>
          {loading ? <ActivityIndicator color="white" /> : (
            <>
              <Ionicons name="save-outline" size={18} color="white" />
              <Text style={styles.btnText}>Update Profile</Text>
            </>
          )}
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
        <Ionicons name="log-out-outline" size={20} color="#DC2626" />
        <Text style={styles.logoutText}>Logout</Text>
      </TouchableOpacity>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:28, alignItems:"center", borderBottomLeftRadius:28, borderBottomRightRadius:28 },
  avatarWrap: { position:"relative", marginBottom:16 },
  avatar: { width:100, height:100, borderRadius:50, borderWidth:4, borderColor:"rgba(255,255,255,.3)" },
  avatarFallback: { width:100, height:100, borderRadius:50, backgroundColor:"rgba(255,255,255,.2)", justifyContent:"center", alignItems:"center", borderWidth:4, borderColor:"rgba(255,255,255,.3)" },
  avatarLetter: { color:"white", fontSize:40, fontWeight:"800" },
  cameraBtn: { position:"absolute", bottom:0, right:0, backgroundColor:"white", borderRadius:20, padding:6, shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:.15, shadowRadius:4, elevation:3 },
  heroName: { color:"white", fontSize:22, fontWeight:"800", marginBottom:4 },
  heroEmail: { color:"rgba(255,255,255,.7)", fontSize:14, marginBottom:14 },
  roleBadge: { paddingHorizontal:16, paddingVertical:6, borderRadius:100, marginBottom:16 },
  roleText: { fontSize:12, fontWeight:"700" },
  infoRow: { flexDirection:"row", gap:12, width:"100%" },
  infoItem: { flex:1, backgroundColor:"rgba(255,255,255,.1)", borderRadius:12, padding:12, alignItems:"center" },
  infoLabel: { color:"rgba(255,255,255,.6)", fontSize:11, fontWeight:"600", marginBottom:4 },
  infoValue: { color:"white", fontSize:13, fontWeight:"700", textTransform:"capitalize" },
  card: { margin:16, backgroundColor:"white", borderRadius:20, padding:20, borderWidth:1.5, borderColor:R.light, shadowColor:"#000", shadowOffset:{width:0,height:4}, shadowOpacity:.06, shadowRadius:12, elevation:4 },
  cardHeader: { flexDirection:"row", alignItems:"center", gap:10, marginBottom:20 },
  sectionBar: { width:4, height:22, borderRadius:4, backgroundColor:R.main },
  cardTitle: { fontSize:18, fontWeight:"800", color:R.text },
  field: { marginBottom:16 },
  label: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:8 },
  inputWrap: { flexDirection:"row", alignItems:"center", backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, paddingHorizontal:14, paddingVertical:2 },
  input: { flex:1, paddingVertical:13, fontSize:15, color:R.text },
  hint: { fontSize:11, color:R.soft, marginTop:4 },
  securityBox: { flexDirection:"row", alignItems:"flex-start", gap:8, backgroundColor:R.light, borderRadius:12, padding:12, marginBottom:16, borderLeftWidth:3, borderLeftColor:R.main },
  securityText: { fontSize:12, color:R.muted, lineHeight:18, flex:1 },
  btn: { backgroundColor:R.main, borderRadius:14, padding:15, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, shadowColor:R.main, shadowOffset:{width:0,height:6}, shadowOpacity:.35, shadowRadius:12, elevation:6 },
  btnText: { color:"white", fontSize:16, fontWeight:"700" },
  logoutBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, margin:16, marginTop:0, backgroundColor:"#FEE2E2", borderRadius:14, padding:16, borderWidth:1.5, borderColor:"#FECACA" },
  logoutText: { color:"#DC2626", fontSize:15, fontWeight:"700" },
})