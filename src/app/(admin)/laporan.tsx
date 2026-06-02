import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }
const FILTERS = ["semua", "pending", "approved", "rejected"]

export default function AdminLaporan() {
  const router = useRouter()
  const [laporan, setLaporan] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [activeFilter, setActiveFilter] = useState("semua")

  useEffect(() => { fetchLaporan() }, [])

  useEffect(() => {
    let data = laporan
    if (activeFilter !== "semua") data = data.filter(d => d.status === activeFilter)
    if (search.trim()) data = data.filter(d => d.title?.toLowerCase().includes(search.toLowerCase()))
    setFiltered(data)
  }, [laporan, activeFilter, search])

  const fetchLaporan = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/laporan`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data = Array.isArray(res.data) ? res.data : res.data.data || []
      setLaporan(data)
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (id: number, status: string) => {
    try {
      const token = await getToken()
      await axios.put(`${BASE_URL}/api/laporan/status/${id}`, { status, response: "" }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchLaporan()
    } catch {
      alert("Gagal update status")
    }
  }

  const confirmStatus = (id: number, status: string) => {
    if (!confirm(`Ubah status jadi "${status}"?`)) return
    updateStatus(id, status)
  }

  const statusColor = (s: string) => s === "approved" ? "#059669" : s === "rejected" ? "#DC2626" : "#D97706"
  const statusBg    = (s: string) => s === "approved" ? "#D1FAE5" : s === "rejected" ? "#FEE2E2" : "#FEF3C7"

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Kelola Laporan</Text>
        <Text style={styles.heroDesc}>{laporan.length} laporan masuk</Text>
      </View>

      <View style={{ padding:16 }}>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={R.soft} />
          <TextInput style={styles.searchInput} placeholder="Cari laporan..." placeholderTextColor="#bca0a0"
            value={search} onChangeText={setSearch} />
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom:16 }}>
          {FILTERS.map(f => (
            <TouchableOpacity key={f} onPress={() => setActiveFilter(f)}
              style={[styles.chip, activeFilter === f && styles.chipActive]}>
              <Text style={[styles.chipText, activeFilter === f && styles.chipTextActive]}>
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={40} color={R.soft} />
            <Text style={styles.emptyText}>Tidak ada laporan</Text>
          </View>
        ) : (
          filtered.map((item: any) => (
            <View key={item.id} style={styles.card}>
              <TouchableOpacity onPress={() => {
                // @ts-ignore
                router.push(`/admin-detail/${item.id}`)
              }}>
                <Text style={styles.cardTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.cardMeta}>{item.name || "User"} • {item.category_name || "-"}</Text>
                <Text style={styles.cardDesc} numberOfLines={2}>{item.description}</Text>
              </TouchableOpacity>
              <View style={styles.cardFooter}>
                <View style={[styles.statusBadge, { backgroundColor: statusBg(item.status) }]}>
                  <Text style={[styles.statusText, { color: statusColor(item.status) }]}>{item.status}</Text>
                </View>
                <View style={styles.actions}>
                  {item.status !== "approved" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor:"#D1FAE5" }]}
                      onPress={() => confirmStatus(item.id, "approved")}>
                      <Ionicons name="checkmark" size={14} color="#059669" />
                      <Text style={[styles.actionText, { color:"#059669" }]}>Approve</Text>
                    </TouchableOpacity>
                  )}
                  {item.status !== "rejected" && (
                    <TouchableOpacity style={[styles.actionBtn, { backgroundColor:"#FEE2E2" }]}
                      onPress={() => confirmStatus(item.id, "rejected")}>
                      <Ionicons name="close" size={14} color="#DC2626" />
                      <Text style={[styles.actionText, { color:"#DC2626" }]}>Reject</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            </View>
          ))
        )}
      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:24, paddingTop:32, borderBottomLeftRadius:24, borderBottomRightRadius:24, marginBottom:16 },
  heroTitle: { color:"white", fontSize:24, fontWeight:"800", marginBottom:4 },
  heroDesc: { color:"rgba(255,255,255,.7)", fontSize:13 },
  searchWrap: { flexDirection:"row", alignItems:"center", gap:10, backgroundColor:"white", borderRadius:12, paddingHorizontal:14, paddingVertical:10, borderWidth:1.5, borderColor:R.light, marginBottom:12 },
  searchInput: { flex:1, fontSize:14, color:R.text },
  chip: { paddingHorizontal:16, paddingVertical:8, borderRadius:100, backgroundColor:"white", borderWidth:1.5, borderColor:R.light, marginRight:8 },
  chipActive: { backgroundColor:R.main, borderColor:R.main },
  chipText: { fontSize:13, fontWeight:"600", color:R.muted },
  chipTextActive: { color:"white" },
  empty: { alignItems:"center", padding:40, gap:8 },
  emptyText: { color:R.muted, fontSize:14 },
  card: { backgroundColor:"white", borderRadius:16, padding:16, marginBottom:12, borderWidth:1.5, borderColor:R.light },
  cardTitle: { fontSize:15, fontWeight:"700", color:R.text, marginBottom:3 },
  cardMeta: { fontSize:12, color:R.muted, marginBottom:6 },
  cardDesc: { fontSize:13, color:"#4a4a4a", lineHeight:18, marginBottom:12 },
  cardFooter: { flexDirection:"row", alignItems:"center", justifyContent:"space-between" },
  statusBadge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  statusText: { fontSize:11, fontWeight:"700", textTransform:"capitalize" },
  actions: { flexDirection:"row", gap:8 },
  actionBtn: { flexDirection:"row", alignItems:"center", gap:4, paddingHorizontal:10, paddingVertical:6, borderRadius:100 },
  actionText: { fontSize:12, fontWeight:"700" },
})