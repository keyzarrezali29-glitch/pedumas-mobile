import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({ total:0, pending:0, approved:0, rejected:0 })
  const [recent, setRecent] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const token = await getToken()
      const res = await axios.get(`${BASE_URL}/api/laporan`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      const data: any[] = Array.isArray(res.data) ? res.data : res.data.data || []
      setStats({
        total: data.length,
        pending:  data.filter(d => d.status === "pending").length,
        approved: data.filter(d => d.status === "approved").length,
        rejected: data.filter(d => d.status === "rejected").length,
      })
      setRecent(data.slice(0, 5))
    } catch (err) {
      console.log("fetch error", err)
    } finally {
      setLoading(false)
    }
  }

  const statusColor = (s: string) => s === "approved" ? "#059669" : s === "rejected" ? "#DC2626" : "#D97706"
  const statusBg    = (s: string) => s === "approved" ? "#D1FAE5" : s === "rejected" ? "#FEE2E2" : "#FEF3C7"

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>

      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Ionicons name="shield-checkmark-outline" size={12} color="rgba(255,255,255,.8)" />
          <Text style={styles.heroBadgeText}>PEDUMAS ADMIN PANEL</Text>
        </View>
        <Text style={styles.heroTitle}>Dashboard Admin</Text>
        <Text style={styles.heroDesc}>Kelola seluruh laporan pengaduan masyarakat.</Text>
      </View>

      {/* STATS */}
      <View style={styles.statsGrid}>
        {[
          { label:"Total Laporan", value:stats.total,    icon:"document-text",   color:"#3B82F6", bg:"#EFF6FF" },
          { label:"Pending",       value:stats.pending,  icon:"time",            color:"#D97706", bg:"#FEF3C7" },
          { label:"Approved",      value:stats.approved, icon:"checkmark-circle",color:"#059669", bg:"#D1FAE5" },
          { label:"Rejected",      value:stats.rejected, icon:"close-circle",    color:"#DC2626", bg:"#FEE2E2" },
        ].map((item, i) => (
          <View key={i} style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor:item.bg }]}>
              <Ionicons name={item.icon as any} size={22} color={item.color} />
            </View>
            <Text style={[styles.statValue, { color:item.color }]}>{item.value}</Text>
            <Text style={styles.statLabel}>{item.label}</Text>
          </View>
        ))}
      </View>

      {/* LAPORAN TERBARU */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
          <TouchableOpacity onPress={() => {
            // @ts-ignore
            router.push("/(admin)/laporan")
          }}>
            <Text style={styles.seeAll}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {recent.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={40} color={R.soft} />
            <Text style={styles.emptyText}>Belum ada laporan</Text>
          </View>
        ) : (
          recent.map((item: any) => (
            <TouchableOpacity key={item.id} style={styles.laporanCard} onPress={() => {
              // @ts-ignore
              router.push(`/admin-detail/${item.id}`)
            }}>
              <View style={styles.laporanInfo}>
                <Text style={styles.laporanTitle} numberOfLines={1}>{item.title}</Text>
                <Text style={styles.laporanMeta}>{item.user_name || "User"} • {item.category_name || "-"}</Text>
              </View>
              <View style={[styles.statusBadge, { backgroundColor: statusBg(item.status) }]}>
                <Text style={[styles.statusText, { color: statusColor(item.status) }]}>{item.status}</Text>
              </View>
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
  heroBadge: { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:"rgba(255,255,255,.2)", paddingHorizontal:12, paddingVertical:5, borderRadius:100, alignSelf:"flex-start", marginBottom:12 },
  heroBadgeText: { color:"rgba(255,255,255,.8)", fontSize:11, fontWeight:"700", letterSpacing:1 },
  heroTitle: { color:"white", fontSize:24, fontWeight:"800", marginBottom:4 },
  heroDesc: { color:"rgba(255,255,255,.7)", fontSize:13 },
  statsGrid: { flexDirection:"row", flexWrap:"wrap", gap:10, paddingHorizontal:16, marginBottom:8 },
  statCard: { flex:1, minWidth:"45%", backgroundColor:"white", borderRadius:16, padding:16, borderWidth:1.5, borderColor:R.light, gap:6 },
  statIcon: { borderRadius:12, padding:10, marginBottom:4, alignSelf:"flex-start" },
  statValue: { fontSize:28, fontWeight:"800" },
  statLabel: { fontSize:12, color:R.muted, fontWeight:"600" },
  section: { margin:16, marginTop:8 },
  sectionHeader: { flexDirection:"row", alignItems:"center", gap:8, marginBottom:12 },
  sectionBar: { width:4, height:20, borderRadius:4, backgroundColor:R.main },
  sectionTitle: { flex:1, fontSize:16, fontWeight:"800", color:R.text },
  seeAll: { fontSize:13, color:R.main, fontWeight:"700" },
  empty: { alignItems:"center", padding:32, gap:8 },
  emptyText: { color:R.muted, fontSize:14 },
  laporanCard: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:14, padding:14, marginBottom:8, borderWidth:1.5, borderColor:R.light, gap:12 },
  laporanInfo: { flex:1 },
  laporanTitle: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:3 },
  laporanMeta: { fontSize:12, color:R.muted },
  statusBadge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  statusText: { fontSize:11, fontWeight:"700", textTransform:"capitalize" },
})