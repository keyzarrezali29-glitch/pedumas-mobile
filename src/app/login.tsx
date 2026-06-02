import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from "react-native"
import axios from "axios"
import Toast from "react-native-toast-message"
import { useRouter } from "expo-router"
import { setToken, setUser } from "../utils/storage"
import { BASE_URL } from "../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", mid:"#CD5C5C", soft:"#E8A0A0", light:"#F5D5D5" }

export default function Login() {
  const router = useRouter()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)

  const handleLogin = async () => {
    if (!email || !password) {
      Toast.show({ type:"error", text1:"Email dan password wajib diisi" })
      return
    }
    setLoading(true)
    try {
      const res = await axios.post(`${BASE_URL}/api/auth/login`, { email, password })
      await setToken(res.data.token)
      await setUser(res.data.user)
      Toast.show({ type:"success", text1:"Login berhasil!" })

      const role = res.data.user?.role
      if (role === "super_admin") {
        // @ts-ignore
        router.replace("/(superadmin)/dashboard")
      } else if (role === "admin") {
        // @ts-ignore
        router.replace("/(admin)/dashboard")
      } else {
        router.replace("/(tabs)/dashboard")
      }
    } catch (err: any) {
      Toast.show({ type:"error", text1:"Login gagal", text2: err.response?.data?.message || "Periksa email dan password" })
    } finally {
      setLoading(false)
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <View style={styles.hero}>
          <View style={styles.logoBox}>
            <Text style={styles.logoText}>P</Text>
          </View>
          <Text style={styles.appName}>PEDUMAS</Text>
          <Text style={styles.appSub}>Pengaduan Masyarakat</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Masuk</Text>
          <Text style={styles.subtitle}>Selamat datang kembali!</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput
              style={styles.input}
              placeholder="Masukkan email"
              placeholderTextColor="#bca0a0"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.passWrap}>
              <TextInput
                style={[styles.input, { flex:1, marginBottom:0, borderWidth:0, backgroundColor:"transparent" }]}
                placeholder="Masukkan password"
                placeholderTextColor="#bca0a0"
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} style={styles.eyeBtn}>
                <Text style={{ color:R.main, fontSize:12, fontWeight:"600" }}>{showPass ? "Hide":"Show"}</Text>
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity style={[styles.btn, loading && { opacity:.7 }]} onPress={handleLogin} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Masuk</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/register")} style={styles.linkWrap}>
            <Text style={styles.linkText}>Belum punya akun? <Text style={styles.link}>Daftar Sekarang</Text></Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, paddingTop:80, paddingBottom:60, alignItems:"center", borderBottomLeftRadius:40, borderBottomRightRadius:40, shadowColor:R.dark, shadowOffset:{width:0,height:8}, shadowOpacity:.4, shadowRadius:16, elevation:10 },
  logoBox: { width:72, height:72, borderRadius:20, backgroundColor:"rgba(255,255,255,.2)", justifyContent:"center", alignItems:"center", marginBottom:12 },
  logoText: { color:"white", fontSize:36, fontWeight:"800" },
  appName: { color:"white", fontSize:28, fontWeight:"800", letterSpacing:2 },
  appSub: { color:"rgba(255,255,255,.7)", fontSize:13, marginTop:4 },
  card: { margin:20, marginTop:-20, backgroundColor:"white", borderRadius:24, padding:24, shadowColor:"#000", shadowOffset:{width:0,height:4}, shadowOpacity:.08, shadowRadius:16, elevation:6 },
  title: { fontSize:24, fontWeight:"800", color:"#1a0505", marginBottom:6 },
  subtitle: { fontSize:14, color:"#7a3535", marginBottom:24 },
  inputGroup: { marginBottom:16 },
  label: { fontSize:14, fontWeight:"600", color:"#1a0505", marginBottom:8 },
  input: { backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:"#F5D5D5", borderRadius:12, padding:14, fontSize:15, color:"#1a0505" },
  passWrap: { flexDirection:"row", alignItems:"center", backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:"#F5D5D5", borderRadius:12, paddingRight:8 },
  eyeBtn: { paddingHorizontal:10, paddingVertical:14 },
  btn: { backgroundColor:R.main, borderRadius:14, padding:16, alignItems:"center", marginTop:8, shadowColor:R.main, shadowOffset:{width:0,height:6}, shadowOpacity:.35, shadowRadius:12, elevation:6 },
  btnText: { color:"white", fontSize:16, fontWeight:"700" },
  linkWrap: { marginTop:20, alignItems:"center" },
  linkText: { color:"#7a3535", fontSize:14 },
  link: { color:R.main, fontWeight:"700" },
})