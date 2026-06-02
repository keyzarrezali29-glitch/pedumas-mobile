import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function AdminPelapor() {
  const router = useRouter()
  const [pelapor, setPelapor] = useState<any[]>([])
  const [filtered, setFiltered] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")

  useEffect(() => { fetchPelapor() }, [])

  useEffect(() => {
    if (search.trim()) {
      setFiltered(pelapor.filter(p =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.email?.toLowerCase().includes(search.toLowerCase())
      ))
    } else {
      setFiltered(pelapor)
    }
  }, [search, pelapor])

  const fetchPelapor = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/laporan`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const laporan: any[] = Array.isArray(res.data) ? res.data : res.data.data || []
      const userMap = new Map()
      laporan.forEach(l => {
        if (!userMap.has(l.user_id)) {
          userMap.set(l.user_id, {
            id: l.user_id,
            name: l.name,
            email: l.email || "-",
            totalLaporan: 1,
            pending: l.status === "pending" ? 1 : 0,
            approved: l.status === "approved" ? 1 : 0,
            rejected: l.status === "rejected" ? 1 : 0,
          })
        } else {
          const u = userMap.get(l.user_id)
          u.totalLaporan++
          if (l.status === "pending") u.pending++
          if (l.status === "approved") u.approved++
          if (l.status === "rejected") u.rejected++
        }
      })
      const data = Array.from(userMap.values())
      setPelapor(data)
      setFiltered(data)
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>
      <View style={styles.hero}>
        <Text style={styles.heroTitle}>Data Pelapor</Text>
        <Text style={styles.heroDesc}>{pelapor.length} pelapor terdaftar</Text>
      </View>

      <View style={{ padding:16 }}>
        <View style={styles.searchWrap}>
          <Ionicons name="search-outline" size={18} color={R.soft} />
          <TextInput style={styles.searchInput} placeholder="Cari nama pelapor..."
            placeholderTextColor="#bca0a0" value={search} onChangeText={setSearch} />
        </View>

        {filtered.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="people-outline" size={40} color={R.soft} />
            <Text style={styles.emptyText}>Tidak ada pelapor</Text>
          </View>
        ) : (
          filtered.map((item: any, i: number) => (
            <TouchableOpacity key={i} style={styles.card} onPress={() => {
              // @ts-ignore
              router.push(`/user-detail/${item.id}`)
            }}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{item.name?.charAt(0)?.toUpperCase() || "?"}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.name}>{item.name || "User"}</Text>
                <Text style={styles.email}>{item.email}</Text>
                <View style={styles.statsRow}>
                  <View style={[styles.statChip, { backgroundColor:"#EFF6FF" }]}>
                    <Text style={[styles.statText, { color:"#3B82F6" }]}>Total: {item.totalLaporan}</Text>
                  </View>
                  <View style={[styles.statChip, { backgroundColor:"#FEF3C7" }]}>
                    <Text style={[styles.statText, { color:"#D97706" }]}>Pending: {item.pending}</Text>
                  </View>
                  <View style={[styles.statChip, { backgroundColor:"#D1FAE5" }]}>
                    <Text style={[styles.statText, { color:"#059669" }]}>Done: {item.approved}</Text>
                  </View>
                </View>
              </View>
              <Ionicons name="chevron-forward" size={18} color={R.soft} />
            </TouchableOpacity>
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
  searchWrap: { flexDirection:"row", alignItems:"center", gap:10, backgroundColor:"white", borderRadius:12, paddingHorizontal:14, paddingVertical:10, borderWidth:1.5, borderColor:R.light, marginBottom:16, elevation:1 },
  searchInput: { flex:1, fontSize:14, color:R.text },
  empty: { alignItems:"center", padding:40, gap:8 },
  emptyText: { color:R.muted, fontSize:14 },
  card: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:16, padding:16, marginBottom:10, borderWidth:1.5, borderColor:R.light, gap:12, elevation:1 },
  avatar: { width:46, height:46, borderRadius:23, backgroundColor:R.main, justifyContent:"center", alignItems:"center" },
  avatarText: { color:"white", fontWeight:"800", fontSize:18 },
  info: { flex:1 },
  name: { fontSize:15, fontWeight:"700", color:R.text, marginBottom:3 },
  email: { fontSize:12, color:"#6b7280", marginBottom:8 },
  statsRow: { flexDirection:"row", gap:6, flexWrap:"wrap" },
  statChip: { paddingHorizontal:8, paddingVertical:3, borderRadius:100 },
  statText: { fontSize:11, fontWeight:"700" },
})