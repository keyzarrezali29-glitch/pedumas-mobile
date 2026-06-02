import { useEffect, useState } from "react"
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, RefreshControl, ActivityIndicator, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"
import Toast from "react-native-toast-message"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

const statusColor = (s: string) => {
  if (s==="approved") return { bg:"#D1FAE5", text:"#059669" }
  if (s==="rejected") return { bg:"#FEE2E2", text:"#DC2626" }
  return { bg:"#FEF3C7", text:"#D97706" }
}

const FILTERS = [
  { key:"all", label:"Semua" },
  { key:"pending", label:"Pending" },
  { key:"approved", label:"Approved" },
  { key:"rejected", label:"Rejected" },
]

export default function Reports() {
  const router = useRouter()
  const [reports, setReports] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [filter, setFilter] = useState("all")
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchReports = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/laporan/my-reports`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setReports(res.data)
    } catch (err) { console.log(err) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchReports() }, [])

  const handleDelete = (id: number, title: string) => {
    Alert.alert("Hapus Laporan", `Hapus "${title}"?`, [
      { text:"Batal", style:"cancel" },
      { text:"Hapus", style:"destructive", onPress: async () => {
        try {
          const token = await getToken()
          await axios.delete(`${BASE_URL}/api/laporan/${id}`, { headers: { Authorization:`Bearer ${token}` } })
          Toast.show({ type:"success", text1:"Laporan berhasil dihapus" })
          fetchReports()
        } catch { Toast.show({ type:"error", text1:"Gagal menghapus laporan" }) }
      }}
    ])
  }

  const filtered = reports.filter(item => {
    const matchSearch = item.title?.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter==="all" ? true : item.status===filter
    return matchSearch && matchFilter
  })

  if (loading) return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#FDF5F5" }}>
      <ActivityIndicator size="large" color={R.main} />
    </View>
  )

  return (
    <View style={styles.container}>

      {/* SEARCH */}
      <View style={styles.searchWrap}>
        <Ionicons name="search-outline" size={18} color={R.soft} style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Cari laporan..."
          placeholderTextColor="#bca0a0"
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <TouchableOpacity onPress={() => setSearch("")}>
            <Ionicons name="close-circle" size={18} color={R.soft} />
          </TouchableOpacity>
        )}
      </View>

      {/* FILTER CHIPS */}
      <View style={styles.chips}>
        {FILTERS.map(f => (
          <TouchableOpacity key={f.key} onPress={() => setFilter(f.key)}
            style={[styles.chip, filter===f.key && styles.chipActive]}>
            <Text style={[styles.chipText, filter===f.key && styles.chipTextActive]}>{f.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* COUNT */}
      <View style={styles.countRow}>
        <Text style={styles.countText}>{filtered.length} laporan</Text>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={item => String(item.id)}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchReports() }} tintColor={R.main} />}
        contentContainerStyle={{ padding:16, paddingTop:8 }}
        renderItem={({ item }) => {
          const sc = statusColor(item.status)
          return (
            <TouchableOpacity style={styles.card} onPress={() => // @ts-ignore
              router.push(`/detail/${item.id}`)}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                <View style={[styles.badge, { backgroundColor:sc.bg }]}>
                  <Text style={[styles.badgeText, { color:sc.text }]}>{item.status}</Text>
                </View>
              </View>

              {item.category_name && (
                <View style={styles.catRow}>
                  <Ionicons name="pricetag-outline" size={12} color={R.muted} />
                  <Text style={styles.catText}>{item.category_name}</Text>
                </View>
              )}

              <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>

              <View style={styles.cardBottom}>
                <View style={styles.dateRow}>
                  <Ionicons name="calendar-outline" size={12} color={R.soft} />
                  <Text style={styles.cardDate}>{new Date(item.created_at).toLocaleDateString("id-ID")}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDelete(item.id, item.title)} style={styles.deleteBtn}>
                  <Ionicons name="trash-outline" size={14} color="#DC2626" />
                  <Text style={styles.deleteBtnText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </TouchableOpacity>
          )
        }}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={48} color={R.soft} />
            <Text style={styles.emptyText}>Tidak ada laporan</Text>
            <Text style={styles.emptySub}>
              {search ? "Coba kata kunci lain" : "Belum ada laporan yang dibuat"}
            </Text>
          </View>
        }
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  searchWrap: { flexDirection:"row", alignItems:"center", margin:16, marginBottom:8, backgroundColor:"white", borderWidth:1.5, borderColor:"#F5D5D5", borderRadius:14, paddingHorizontal:14 },
  searchIcon: { marginRight:8 },
  searchInput: { flex:1, paddingVertical:13, fontSize:14, color:"#1a0505" },
  chips: { flexDirection:"row", paddingHorizontal:16, paddingBottom:4, gap:8 },
  chip: { paddingHorizontal:16, paddingVertical:8, borderRadius:100, backgroundColor:"white", borderWidth:1.5, borderColor:"#F5D5D5" },
  chipActive: { backgroundColor:"#B22222", borderColor:"#B22222" },
  chipText: { fontSize:12, fontWeight:"700", color:"#7a3535" },
  chipTextActive: { color:"white" },
  countRow: { paddingHorizontal:16, paddingVertical:6 },
  countText: { fontSize:12, color:"#7a3535", fontWeight:"500" },
  card: { backgroundColor:"white", borderRadius:18, padding:16, marginBottom:12, borderWidth:1.5, borderColor:"#F5D5D5", shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:.04, shadowRadius:8, elevation:2 },
  cardTop: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom:8 },
  cardTitle: { fontSize:15, fontWeight:"700", color:"#1a0505", flex:1, marginRight:8 },
  badge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  badgeText: { fontSize:11, fontWeight:"700" },
  catRow: { flexDirection:"row", alignItems:"center", gap:4, marginBottom:6 },
  catText: { fontSize:12, color:"#7a3535" },
  cardDesc: { fontSize:13, color:"#7a3535", lineHeight:20, marginBottom:10 },
  cardBottom: { flexDirection:"row", justifyContent:"space-between", alignItems:"center" },
  dateRow: { flexDirection:"row", alignItems:"center", gap:4 },
  cardDate: { fontSize:11, color:"#E8A0A0" },
  deleteBtn: { flexDirection:"row", alignItems:"center", gap:4, backgroundColor:"#FEE2E2", paddingHorizontal:12, paddingVertical:6, borderRadius:8 },
  deleteBtnText: { color:"#DC2626", fontSize:12, fontWeight:"600" },
  empty: { alignItems:"center", padding:48, gap:8 },
  emptyText: { fontSize:16, color:"#7a3535", fontWeight:"700", marginTop:8 },
  emptySub: { fontSize:13, color:"#E8A0A0", textAlign:"center" },
})