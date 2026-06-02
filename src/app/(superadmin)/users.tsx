import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Modal } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import Toast from "react-native-toast-message"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function SuperAdminUsers() {
  const router = useRouter()
  const [users, setUsers] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [activeRole, setActiveRole] = useState("semua")
  const [showModal, setShowModal] = useState(false)
  const [newName, setNewName] = useState("")
  const [newEmail, setNewEmail] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [adding, setAdding] = useState(false)

  useEffect(() => { fetchUsers() }, [])

  useEffect(() => {
    let data = users
    if (activeRole !== "semua") data = data.filter(u => u.role === activeRole)
    if (search.trim()) data = data.filter(u =>
      u.name?.toLowerCase().includes(search.toLowerCase()) ||
      u.email?.toLowerCase().includes(search.toLowerCase()))
    setFiltered(data)
  }, [users, activeRole, search])

  const fetchUsers = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/users`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setUsers(data)
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  const deleteUser = async (id: number, e: any) => {
    e.stopPropagation()
    if (!confirm("Yakin ingin menghapus user ini?")) return
    try {
      const token = await getToken()
      await axios.delete(`${BASE_URL}/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchUsers()
      Toast.show({ type:"success", text1:"User berhasil dihapus" })
    } catch { Toast.show({ type:"error", text1:"Gagal menghapus user" }) }
  }

  const addAdmin = async () => {
    if (!newName.trim() || !newEmail.trim() || !newPassword.trim()) {
      Toast.show({ type:"error", text1:"Semua field wajib diisi" }); return
    }
    setAdding(true)
    try {
      await axios.post(`${BASE_URL}/api/auth/register`, {
        name: newName.trim(), email: newEmail.trim(),
        password: newPassword.trim(), role: "admin"
      })
      Toast.show({ type:"success", text1:"Admin berhasil ditambahkan!" })
      setShowModal(false)
      setNewName(""); setNewEmail(""); setNewPassword("")
      fetchUsers()
    } catch (err: any) {
      Toast.show({ type:"error", text1:"Gagal menambah admin", text2: err.response?.data?.message || "" })
    } finally { setAdding(false) }
  }

  const roleColor = (r: string) => r === "super_admin" ? "#7C3AED" : r === "admin" ? "#B22222" : "#059669"
  const roleBg    = (r: string) => r === "super_admin" ? "#EDE9FE" : r === "admin" ? "#F5D5D5" : "#D1FAE5"

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Kelola Pengguna</Text>
          <Text style={styles.heroDesc}>{users.length} pengguna terdaftar</Text>
        </View>

        <View style={{ padding:16 }}>
          <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
            <Ionicons name="person-add-outline" size={18} color="white" />
            <Text style={styles.addBtnText}>Tambah Admin</Text>
          </TouchableOpacity>

          <View style={styles.searchWrap}>
            <Ionicons name="search-outline" size={18} color={R.soft} />
            <TextInput style={styles.searchInput} placeholder="Cari nama atau email..."
              placeholderTextColor="#bca0a0" value={search} onChangeText={setSearch} />
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom:16 }}>
            {["semua", "user", "admin", "super_admin"].map(r => (
              <TouchableOpacity key={r} onPress={() => setActiveRole(r)}
                style={[styles.chip, activeRole === r && styles.chipActive]}>
                <Text style={[styles.chipText, activeRole === r && styles.chipTextActive]}>
                  {r === "semua" ? "Semua" : r.replace(/_/g," ").replace(/\b\w/g, c => c.toUpperCase())}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>

          {filtered.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="people-outline" size={40} color={R.soft} />
              <Text style={styles.emptyText}>Tidak ada pengguna</Text>
            </View>
          ) : (
            filtered.map((item: any, i: number) => (
              <TouchableOpacity key={i} style={styles.card} onPress={() => {
                // @ts-ignore
                router.push(`/user-detail/${item.id}`)
              }}>
                <View style={[styles.avatar, { backgroundColor: roleColor(item.role) }]}>
                  <Text style={styles.avatarText}>{item.name?.charAt(0)?.toUpperCase()}</Text>
                </View>
                <View style={styles.info}>
                  <Text style={styles.name}>{item.name}</Text>
                  <Text style={styles.email}>{item.email}</Text>
                  <View style={[styles.roleBadge, { backgroundColor: roleBg(item.role) }]}>
                    <Text style={[styles.roleText, { color: roleColor(item.role) }]}>
                      {item.role?.replace(/_/g," ")}
                    </Text>
                  </View>
                </View>
                {item.role !== "super_admin" && (
                  <TouchableOpacity onPress={(e) => deleteUser(item.id, e)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={18} color="#DC2626" />
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>

      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Tambah Admin Baru</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={R.muted} />
              </TouchableOpacity>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nama Lengkap</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="person-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
                <TextInput style={styles.input} value={newName} onChangeText={setNewName}
                  placeholder="Nama admin" placeholderTextColor="#bca0a0" />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Email</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="mail-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
                <TextInput style={styles.input} value={newEmail} onChangeText={setNewEmail}
                  placeholder="Email admin" placeholderTextColor="#bca0a0"
                  keyboardType="email-address" autoCapitalize="none" />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Password</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="lock-closed-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
                <TextInput style={styles.input} value={newPassword} onChangeText={setNewPassword}
                  placeholder="Password admin" placeholderTextColor="#bca0a0" secureTextEntry />
              </View>
            </View>

            <TouchableOpacity style={[styles.saveBtn, adding && { opacity:.7 }]}
              onPress={addAdmin} disabled={adding}>
              {adding ? <ActivityIndicator color="white" /> : (
                <>
                  <Ionicons name="person-add-outline" size={18} color="white" />
                  <Text style={styles.saveBtnText}>Tambah Admin</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      <Toast />
    </>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:24, paddingTop:32, borderBottomLeftRadius:24, borderBottomRightRadius:24, marginBottom:16 },
  heroTitle: { color:"white", fontSize:24, fontWeight:"800", marginBottom:4 },
  heroDesc: { color:"rgba(255,255,255,.7)", fontSize:13 },
  addBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, backgroundColor:R.main, borderRadius:12, padding:14, marginBottom:12, elevation:4 },
  addBtnText: { color:"white", fontSize:15, fontWeight:"700" },
  searchWrap: { flexDirection:"row", alignItems:"center", gap:10, backgroundColor:"white", borderRadius:12, paddingHorizontal:14, paddingVertical:10, borderWidth:1.5, borderColor:R.light, marginBottom:12, elevation:1 },
  searchInput: { flex:1, fontSize:14, color:R.text },
  chip: { paddingHorizontal:16, paddingVertical:8, borderRadius:100, backgroundColor:"white", borderWidth:1.5, borderColor:R.light, marginRight:8 },
  chipActive: { backgroundColor:R.main, borderColor:R.main },
  chipText: { fontSize:13, fontWeight:"600", color:R.muted },
  chipTextActive: { color:"white" },
  empty: { alignItems:"center", padding:40, gap:8 },
  emptyText: { color:R.muted, fontSize:14 },
  card: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:16, padding:16, marginBottom:10, borderWidth:1.5, borderColor:R.light, gap:12, elevation:1 },
  avatar: { width:46, height:46, borderRadius:23, justifyContent:"center", alignItems:"center" },
  avatarText: { color:"white", fontWeight:"800", fontSize:18 },
  info: { flex:1, gap:3 },
  name: { fontSize:15, fontWeight:"700", color:R.text },
  email: { fontSize:12, color:"#6b7280" },
  roleBadge: { paddingHorizontal:10, paddingVertical:3, borderRadius:100, alignSelf:"flex-start", marginTop:4 },
  roleText: { fontSize:11, fontWeight:"700", textTransform:"capitalize" },
  deleteBtn: { backgroundColor:"#FEE2E2", borderRadius:10, padding:10 },
  modalOverlay: { flex:1, backgroundColor:"rgba(0,0,0,.5)", justifyContent:"flex-end" },
  modalCard: { backgroundColor:"white", borderTopLeftRadius:24, borderTopRightRadius:24, padding:24 },
  modalHeader: { flexDirection:"row", alignItems:"center", justifyContent:"space-between", marginBottom:20 },
  modalTitle: { fontSize:18, fontWeight:"800", color:R.text },
  field: { marginBottom:16 },
  label: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:8 },
  inputWrap: { flexDirection:"row", alignItems:"center", backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, paddingHorizontal:14, paddingVertical:2 },
  input: { flex:1, paddingVertical:13, fontSize:15, color:R.text },
  saveBtn: { backgroundColor:R.main, borderRadius:14, padding:15, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, elevation:4 },
  saveBtnText: { color:"white", fontSize:16, fontWeight:"700" },
})