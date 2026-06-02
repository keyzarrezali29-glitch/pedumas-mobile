import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Image } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter, useLocalSearchParams } from "expo-router"
import { getToken, getUser } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function UserDetail() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const [user, setUser] = useState<any>(null)
  const [laporan, setLaporan] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [currentUser, setCurrentUser] = useState<any>(null)

  useEffect(() => { fetchData() }, [id])

  const fetchData = async () => {
    try {
      const token = await getToken()
      const cu = await getUser()
      setCurrentUser(cu)
      const headers = { Authorization: `Bearer ${token}` }
      const [usersRes, laporanRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/users`, { headers }),
        axios.get(`${BASE_URL}/api/laporan`, { headers }),
      ])
      const users: any[] = Array.isArray(usersRes.data) ? usersRes.data : []
      const found = users.find(u => u.id === Number(id))
      setUser(found || null)
      const allLaporan: any[] = Array.isArray(laporanRes.data) ? laporanRes.data : laporanRes.data.data || []
      setLaporan(allLaporan.filter(l => l.user_id === Number(id)))
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  const handleBack = () => {
    if (window.history.length > 1) {
      router.back()
    } else {
      if (currentUser?.role === "super_admin") {
        // @ts-ignore
        router.replace("/(superadmin)/users")
      } else {
        // @ts-ignore
        router.replace("/(admin)/pelapor")
      }
    }
  }

  const statusColor = (s: string) => s === "approved" ? "#059669" : s === "rejected" ? "#DC2626" : "#D97706"
  const statusBg    = (s: string) => s === "approved" ? "#D1FAE5" : s === "rejected" ? "#FEE2E2" : "#FEF3C7"
  const roleColor   = (r: string) => r === "super_admin" ? "#7C3AED" : r === "admin" ? "#B22222" : "#059669"
  const roleBg      = (r: string) => r === "super_admin" ? "#EDE9FE" : r === "admin" ? "#F5D5D5" : "#D1FAE5"

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />
  if (!user) return <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}><Text>User tidak ditemukan</Text></View>

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:40 }}>
      <View style={styles.hero}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>
        {user.photo ? (
          <Image source={{ uri:`${BASE_URL}/uploads/${user.photo}` }} style={styles.avatar} />
        ) : (
          <View style={styles.avatarFallback}>
            <Text style={styles.avatarLetter}>{user.name?.charAt(0)?.toUpperCase()}</Text>
          </View>
        )}
        <Text style={styles.heroName}>{user.name}</Text>
        <Text style={styles.heroEmail}>{user.email}</Text>
        <View style={[styles.roleBadge, { backgroundColor: roleBg(user.role) }]}>
          <Text style={[styles.roleText, { color: roleColor(user.role) }]}>
            {user.role?.replace(/_/g," ").toUpperCase()}
          </Text>
        </View>
      </View>

      <View style={{ padding:16, gap:16 }}>

        {/* INFO */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Informasi Pengguna</Text>
          </View>
          {[
            { icon:"person-outline",   label:"Nama",      value: user.name },
            { icon:"mail-outline",     label:"Email",     value: user.email },
            { icon:"shield-outline",   label:"Role",      value: user.role?.replace(/_/g," ") },
          ].map((item, i) => (
            <View key={i} style={styles.infoRow}>
              <Ionicons name={item.icon as any} size={16} color={R.soft} style={{ width:22 }} />
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* STATS */}
        <View style={styles.statsGrid}>
          {[
            { label:"Total",    value: laporan.length,                                      color:"#3B82F6", bg:"#EFF6FF" },
            { label:"Pending",  value: laporan.filter(l => l.status === "pending").length,   color:"#D97706", bg:"#FEF3C7" },
            { label:"Approved", value: laporan.filter(l => l.status === "approved").length,  color:"#059669", bg:"#D1FAE5" },
            { label:"Rejected", value: laporan.filter(l => l.status === "rejected").length,  color:"#DC2626", bg:"#FEE2E2" },
          ].map((item, i) => (
            <View key={i} style={[styles.statCard, { borderColor: item.bg }]}>
              <Text style={[styles.statValue, { color: item.color }]}>{item.value}</Text>
              <Text style={styles.statLabel}>{item.label}</Text>
            </View>
          ))}
        </View>

        {/* LAPORAN */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Laporan ({laporan.length})</Text>
          </View>
          {laporan.length === 0 ? (
            <View style={styles.empty}>
              <Ionicons name="document-outline" size={36} color={R.soft} />
              <Text style={styles.emptyText}>Belum ada laporan</Text>
            </View>
          ) : (
            laporan.map((item: any, i: number) => (
              <TouchableOpacity key={i} style={styles.laporanCard} onPress={() => {
                // @ts-ignore
                router.push(`/admin-detail/${item.id}`)
              }}>
                <View style={styles.laporanInfo}>
                  <Text style={styles.laporanTitle} numberOfLines={1}>{item.title}</Text>
                  <Text style={styles.laporanMeta}>{item.category_name || "-"} • {new Date(item.created_at).toLocaleDateString("id-ID")}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: statusBg(item.status) }]}>
                  <Text style={[styles.statusText, { color: statusColor(item.status) }]}>{item.status}</Text>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>

      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:24, paddingTop:32, borderBottomLeftRadius:24, borderBottomRightRadius:24, alignItems:"center", gap:8 },
  backBtn: { flexDirection:"row", alignItems:"center", gap:6, alignSelf:"flex-start", marginBottom:8 },
  backText: { color:"white", fontSize:14, fontWeight:"600" },
  avatar: { width:90, height:90, borderRadius:45, borderWidth:4, borderColor:"rgba(255,255,255,.3)" },
  avatarFallback: { width:90, height:90, borderRadius:45, backgroundColor:"rgba(255,255,255,.2)", justifyContent:"center", alignItems:"center", borderWidth:4, borderColor:"rgba(255,255,255,.3)" },
  avatarLetter: { color:"white", fontSize:36, fontWeight:"800" },
  heroName: { color:"white", fontSize:22, fontWeight:"800" },
  heroEmail: { color:"rgba(255,255,255,.7)", fontSize:13 },
  roleBadge: { paddingHorizontal:14, paddingVertical:5, borderRadius:100 },
  roleText: { fontSize:12, fontWeight:"700" },
  card: { backgroundColor:"white", borderRadius:16, padding:16, borderWidth:1.5, borderColor:R.light },
  cardHeader: { flexDirection:"row", alignItems:"center", gap:8, marginBottom:14 },
  sectionBar: { width:4, height:18, borderRadius:4, backgroundColor:R.main },
  cardTitle: { fontSize:15, fontWeight:"800", color:R.text },
  infoRow: { flexDirection:"row", alignItems:"center", gap:8, marginBottom:10 },
  infoLabel: { fontSize:13, color:R.muted, fontWeight:"600", width:70 },
  infoValue: { flex:1, fontSize:13, color:R.text, fontWeight:"500", textTransform:"capitalize" },
  statsGrid: { flexDirection:"row", gap:10 },
  statCard: { flex:1, backgroundColor:"white", borderRadius:14, padding:12, borderWidth:1.5, alignItems:"center", gap:4 },
  statValue: { fontSize:24, fontWeight:"800" },
  statLabel: { fontSize:11, color:R.muted, fontWeight:"600" },
  empty: { alignItems:"center", padding:24, gap:8 },
  emptyText: { color:R.muted, fontSize:13 },
  laporanCard: { flexDirection:"row", alignItems:"center", padding:12, borderRadius:12, backgroundColor:"#FDF5F5", marginBottom:8, gap:10 },
  laporanInfo: { flex:1 },
  laporanTitle: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:2 },
  laporanMeta: { fontSize:12, color:R.muted },
  statusBadge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  statusText: { fontSize:11, fontWeight:"700", textTransform:"capitalize" },
})