import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken, getUser } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", mid:"#CD5C5C", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

const statusColor = (s: string) => {
  if (s==="approved") return { bg:"#D1FAE5", text:"#059669" }
  if (s==="rejected") return { bg:"#FEE2E2", text:"#DC2626" }
  return { bg:"#FEF3C7", text:"#D97706" }
}

export default function Dashboard() {
  const router = useRouter()
  const [user, setUserState] = useState<any>(null)
  const [reports, setReports] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)

  const fetchData = async () => {
    try {
      const token = await getToken()
      const u = await getUser()
      setUserState(u)
      const res = await axios.get(`${BASE_URL}/api/laporan/my-reports`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setReports(res.data)
    } catch (err) { console.log(err) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchData() }, [])

  const total    = reports.length
  const pending  = reports.filter(r => r.status==="pending").length
  const approved = reports.filter(r => r.status==="approved").length
  const rejected = reports.filter(r => r.status==="rejected").length
  const recent   = reports.slice(0, 5)

  if (loading) return (
    <View style={styles.loadingBox}>
      <ActivityIndicator size="large" color={R.main} />
    </View>
  )

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchData() }} tintColor={R.main} />}
    >
      {/* HERO */}
      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Ionicons name="shield-checkmark-outline" size={12} color="rgba(255,255,255,.8)" />
          <Text style={styles.heroBadgeText}>PEDUMAS SYSTEM</Text>
        </View>
        <Text style={styles.heroTitle}>Selamat Datang,{"\n"}{user?.name} 👋</Text>
        <Text style={styles.heroDesc}>Pantau laporan pengaduan kamu secara realtime dan modern.</Text>

        {/* QUICK ACTION */}
        <TouchableOpacity style={styles.quickBtn} onPress={() => router.push("/(tabs)/create")}>
          <Ionicons name="add-circle-outline" size={18} color={R.main} />
          <Text style={styles.quickBtnText}>Buat Laporan Sekarang</Text>
        </TouchableOpacity>
      </View>

      {/* STATS GRID */}
      <View style={styles.statsGrid}>
        {[
          { label:"Total Laporan", value:total,    color:R.main,    bg:R.light,   icon:"document-text-outline" as const },
          { label:"Pending",       value:pending,  color:"#D97706", bg:"#FEF3C7", icon:"time-outline" as const },
          { label:"Approved",      value:approved, color:"#059669", bg:"#D1FAE5", icon:"checkmark-circle-outline" as const },
          { label:"Rejected",      value:rejected, color:"#DC2626", bg:"#FEE2E2", icon:"close-circle-outline" as const },
        ].map((s, i) => (
          <View key={i} style={styles.statCard}>
            <View style={{ flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start" }}>
              <View>
                <Text style={[styles.statValue, { color:s.color }]}>{s.value}</Text>
                <Text style={styles.statLabel}>{s.label}</Text>
              </View>
              <View style={[styles.statIcon, { backgroundColor:s.bg }]}>
                <Ionicons name={s.icon} size={22} color={s.color} />
              </View>
            </View>
          </View>
        ))}
      </View>

      {/* RECENT REPORTS */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionTitleRow}>
            <View style={styles.sectionBar} />
            <Text style={styles.sectionTitle}>Laporan Terbaru</Text>
          </View>
          <TouchableOpacity onPress={() => router.push("/(tabs)/reports")}>
            <Text style={styles.seeAll}>Lihat Semua</Text>
          </TouchableOpacity>
        </View>

        {recent.length > 0 ? recent.map((item: any) => {
          const sc = statusColor(item.status)
          return (
            <TouchableOpacity key={item.id} style={styles.reportCard} onPress={() => // @ts-ignore
          router.push(`/detail/${item.id}`)}>
              <View style={styles.reportTop}>
                <Text style={styles.reportTitle} numberOfLines={1}>{item.title}</Text>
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
              <Text style={styles.reportDesc} numberOfLines={2}>{item.description}</Text>
              <View style={styles.reportFooter}>
                <Ionicons name="calendar-outline" size={12} color={R.soft} />
                <Text style={styles.reportDate}>{new Date(item.created_at).toLocaleDateString("id-ID")}</Text>
              </View>
            </TouchableOpacity>
          )
        }) : (
          <View style={styles.empty}>
            <Ionicons name="document-outline" size={48} color={R.soft} />
            <Text style={styles.emptyText}>Belum ada laporan</Text>
            <Text style={styles.emptySub}>Mulai buat laporan sekarang!</Text>
            <TouchableOpacity style={styles.createBtn} onPress={() => router.push("/(tabs)/create")}>
              <Text style={styles.createBtnText}>Buat Laporan Pertama</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>

      {/* CTA BANNER */}
      <View style={styles.ctaBanner}>
        <View>
          <Text style={styles.ctaTitle}>Punya Pengaduan?</Text>
          <Text style={styles.ctaDesc}>Laporkan masalah dengan mudah, cepat, dan akurat.</Text>
        </View>
        <TouchableOpacity style={styles.ctaBtn} onPress={() => router.push("/(tabs)/create")}>
          <Ionicons name="add" size={20} color={R.main} />
        </TouchableOpacity>
      </View>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  loadingBox: { flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:24, paddingTop:24, paddingBottom:32, borderBottomLeftRadius:28, borderBottomRightRadius:28, shadowColor:R.dark, shadowOffset:{width:0,height:8}, shadowOpacity:.3, shadowRadius:16, elevation:8 },
  heroBadge: { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:"rgba(255,255,255,.2)", paddingHorizontal:12, paddingVertical:5, borderRadius:100, alignSelf:"flex-start", marginBottom:14 },
  heroBadgeText: { color:"rgba(255,255,255,.8)", fontSize:11, fontWeight:"700", letterSpacing:1 },
  heroTitle: { color:"white", fontSize:26, fontWeight:"800", lineHeight:34, marginBottom:8 },
  heroDesc: { color:"rgba(255,255,255,.7)", fontSize:14, lineHeight:22, marginBottom:20 },
  quickBtn: { backgroundColor:"white", flexDirection:"row", alignItems:"center", gap:8, padding:12, borderRadius:14, alignSelf:"flex-start" },
  quickBtnText: { color:R.main, fontWeight:"700", fontSize:14 },
  statsGrid: { flexDirection:"row", flexWrap:"wrap", padding:16, gap:12 },
  statCard: { flex:1, minWidth:"44%", backgroundColor:"white", borderRadius:18, padding:18, borderWidth:1.5, borderColor:R.light, shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:.04, shadowRadius:8, elevation:2 },
  statValue: { fontSize:36, fontWeight:"800", lineHeight:42 },
  statLabel: { fontSize:12, color:R.muted, fontWeight:"600", marginTop:4 },
  statIcon: { width:44, height:44, borderRadius:12, justifyContent:"center", alignItems:"center" },
  section: { paddingHorizontal:16, paddingBottom:16 },
  sectionHeader: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom:14 },
  sectionTitleRow: { flexDirection:"row", alignItems:"center", gap:10 },
  sectionBar: { width:4, height:20, borderRadius:4, backgroundColor:R.main },
  sectionTitle: { fontSize:18, fontWeight:"800", color:R.text },
  seeAll: { fontSize:13, color:R.main, fontWeight:"700" },
  reportCard: { backgroundColor:"white", borderRadius:18, padding:16, marginBottom:12, borderWidth:1.5, borderColor:R.light, shadowColor:"#000", shadowOffset:{width:0,height:2}, shadowOpacity:.04, shadowRadius:8, elevation:2 },
  reportTop: { flexDirection:"row", justifyContent:"space-between", alignItems:"center", marginBottom:8 },
  reportTitle: { fontSize:15, fontWeight:"700", color:R.text, flex:1, marginRight:8 },
  badge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  badgeText: { fontSize:11, fontWeight:"700" },
  catRow: { flexDirection:"row", alignItems:"center", gap:4, marginBottom:6 },
  catText: { fontSize:12, color:R.muted },
  reportDesc: { fontSize:13, color:R.muted, lineHeight:20, marginBottom:10 },
  reportFooter: { flexDirection:"row", alignItems:"center", gap:4 },
  reportDate: { fontSize:11, color:R.soft },
  empty: { alignItems:"center", padding:40, gap:8 },
  emptyText: { fontSize:16, color:R.text, fontWeight:"700", marginTop:8 },
  emptySub: { fontSize:13, color:R.muted },
  createBtn: { backgroundColor:R.main, paddingHorizontal:24, paddingVertical:12, borderRadius:12, marginTop:8 },
  createBtnText: { color:"white", fontWeight:"700", fontSize:14 },
  ctaBanner: { margin:16, backgroundColor:R.dark, borderRadius:20, padding:20, flexDirection:"row", alignItems:"center", justifyContent:"space-between" },
  ctaTitle: { color:"white", fontSize:17, fontWeight:"800", marginBottom:4 },
  ctaDesc: { color:"rgba(255,255,255,.7)", fontSize:12, lineHeight:18, maxWidth:200 },
  ctaBtn: { width:48, height:48, borderRadius:"50%" as any, backgroundColor:"white", justifyContent:"center", alignItems:"center" },
})