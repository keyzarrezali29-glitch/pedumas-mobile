import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Modal } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import Toast from "react-native-toast-message"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function AdminKategori() {
  const [kategori, setKategori] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editItem, setEditItem] = useState<any>(null)
  const [nama, setNama] = useState("")
  const [saving, setSaving] = useState(false)

  useEffect(() => { fetchKategori() }, [])

  const fetchKategori = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/categories`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setKategori(Array.isArray(res.data) ? res.data : [])
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  const openAdd = () => { setEditItem(null); setNama(""); setShowModal(true) }
  const openEdit = (item: any) => { setEditItem(item); setNama(item.name); setShowModal(true) }

  const handleSave = async () => {
    if (!nama.trim()) { Toast.show({ type:"error", text1:"Nama kategori wajib diisi" }); return }
    setSaving(true)
    try {
      const token = await getToken()
      const headers = { Authorization: `Bearer ${token}` }
      if (editItem) {
        await axios.put(`${BASE_URL}/api/categories/${editItem.id}`, { name: nama.trim() }, { headers })
        Toast.show({ type:"success", text1:"Kategori berhasil diupdate!" })
      } else {
        await axios.post(`${BASE_URL}/api/categories`, { name: nama.trim() }, { headers })
        Toast.show({ type:"success", text1:"Kategori berhasil ditambahkan!" })
      }
      setShowModal(false); setNama(""); setEditItem(null)
      fetchKategori()
    } catch { Toast.show({ type:"error", text1:"Gagal menyimpan kategori" }) }
    finally { setSaving(false) }
  }

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus kategori ini?")) return
    try {
      const token = await getToken()
      await axios.delete(`${BASE_URL}/api/categories/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      Toast.show({ type:"success", text1:"Kategori berhasil dihapus" })
      fetchKategori()
    } catch { Toast.show({ type:"error", text1:"Gagal menghapus kategori" }) }
  }

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <>
      <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>
        <View style={styles.hero}>
          <Text style={styles.heroTitle}>Kelola Kategori</Text>
          <Text style={styles.heroDesc}>{kategori.length} kategori tersedia</Text>
        </View>

        <View style={{ padding:16 }}>
          <TouchableOpacity style={styles.addBtn} onPress={openAdd}>
            <Ionicons name="add-circle-outline" size={18} color="white" />
            <Text style={styles.addBtnText}>Tambah Kategori</Text>
          </TouchableOpacity>

          {kategori.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="list-outline" size={40} color={R.soft} />
              <Text style={styles.emptyText}>Belum ada kategori</Text>
            </View>
          ) : (
            kategori.map((item: any, i: number) => (
              <View key={i} style={styles.card}>
                <View style={styles.iconWrap}>
                  <Ionicons name="grid-outline" size={20} color={R.main} />
                </View>
                <Text style={styles.cardName}>{item.name}</Text>
                <View style={styles.actions}>
                  <TouchableOpacity onPress={() => openEdit(item)} style={styles.editBtn}>
                    <Ionicons name="pencil-outline" size={16} color={R.main} />
                  </TouchableOpacity>
                  <TouchableOpacity onPress={() => handleDelete(item.id)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={16} color="#DC2626" />
                  </TouchableOpacity>
                </View>
              </View>
            ))
          )}
        </View>
      </ScrollView>

      {/* MODAL */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{editItem ? "Edit Kategori" : "Tambah Kategori"}</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Ionicons name="close" size={24} color={R.muted} />
              </TouchableOpacity>
            </View>

            <View style={styles.field}>
              <Text style={styles.label}>Nama Kategori</Text>
              <View style={styles.inputWrap}>
                <Ionicons name="list-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
                <TextInput style={styles.input} value={nama} onChangeText={setNama}
                  placeholder="Contoh: Jalan Rusak" placeholderTextColor="#bca0a0" />
              </View>
            </View>

            <TouchableOpacity style={[styles.saveBtn, saving && { opacity:.7 }]}
              onPress={handleSave} disabled={saving}>
              {saving ? <ActivityIndicator color="white" /> : (
                <>
                  <Ionicons name="save-outline" size={18} color="white" />
                  <Text style={styles.saveBtnText}>{editItem ? "Update" : "Simpan"}</Text>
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
  addBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:8, backgroundColor:R.main, borderRadius:12, padding:14, marginBottom:16, elevation:4 },
  addBtnText: { color:"white", fontSize:15, fontWeight:"700" },
  empty: { alignItems:"center", padding:40, gap:8 },
  emptyText: { color:R.muted, fontSize:14 },
  card: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:14, padding:16, marginBottom:10, borderWidth:1.5, borderColor:R.light, gap:12, elevation:1 },
  iconWrap: { width:40, height:40, borderRadius:12, backgroundColor:R.light, justifyContent:"center", alignItems:"center" },
  cardName: { flex:1, fontSize:15, fontWeight:"700", color:R.text },
  actions: { flexDirection:"row", gap:8 },
  editBtn: { backgroundColor:"#FFF3CD", borderRadius:8, padding:8 },
  deleteBtn: { backgroundColor:"#FEE2E2", borderRadius:8, padding:8 },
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