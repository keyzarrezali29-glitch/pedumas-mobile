import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function SuperAdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState({ totalUser:0, totalAdmin:0, totalSuperAdmin:0, totalAktif:0 })
  const [users, setUsers] = useState<any[]>([])
  const [activities, setActivities] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => { fetchData() }, [])

  const fetchData = async () => {
    try {
      const token = await getToken()
      const headers = { Authorization: `Bearer ${token}` }
      const [usersRes, actRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/users`, { headers }),
        axios.get(`${BASE_URL}/api/activity`, { headers }),
      ])
      const u: any[] = Array.isArray(usersRes.data) ? usersRes.data : usersRes.data.data || []
      setUsers(u)
      setStats({
        totalUser: u.filter(x => x.role === "user").length,
        totalAdmin: u.filter(x => x.role === "admin").length,
        totalSuperAdmin: u.filter(x => x.role === "super_admin").length,
        totalAktif: u.length,
      })
      const act: any[] = Array.isArray(actRes.data) ? actRes.data : actRes.data.data || []
      setActivities(act.slice(0, 5))
    } catch (err) { console.log(err) }
    finally { setLoading(false) }
  }

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:32 }}>

      <View style={styles.hero}>
        <View style={styles.heroBadge}>
          <Ionicons name="shield-checkmark" size={12} color="rgba(255,255,255,.8)" />
          <Text style={styles.heroBadgeText}>SUPER ADMIN PANEL</Text>
        </View>
        <Text style={styles.heroTitle}>Dashboard Super Admin</Text>
        <Text style={styles.heroDesc}>Kelola seluruh pengguna dan sistem PEDUMAS.</Text>
      </View>

      <View style={styles.statsGrid}>
        {[
          { label:"Total Pengguna", value:stats.totalAktif,      icon:"people",          color:"#3B82F6", bg:"#EFF6FF" },
          { label:"User",           value:stats.totalUser,       icon:"person",          color:"#059669", bg:"#D1FAE5" },
          { label:"Admin",          value:stats.totalAdmin,      icon:"shield",          color:"#B22222", bg:"#F5D5D5" },
          { label:"Super Admin",    value:stats.totalSuperAdmin, icon:"shield-checkmark",color:"#7C3AED", bg:"#EDE9FE" },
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

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <Text style={styles.sectionTitle}>Aktivitas Terbaru</Text>
        </View>
        {activities.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="time-outline" size={36} color={R.soft} />
            <Text style={styles.emptyText}>Belum ada aktivitas</Text>
          </View>
        ) : (
          activities.map((item: any, i: number) => (
            <View key={i} style={styles.actCard}>
              <View style={styles.actAvatar}>
                <Text style={styles.actAvatarText}>{item.name?.charAt(0)?.toUpperCase() || "?"}</Text>
              </View>
              <View style={styles.actInfo}>
                <Text style={styles.actName}>{item.name || "User"}</Text>
                <Text style={styles.actAction} numberOfLines={1}>{item.action}</Text>
              </View>
            </View>
          ))
        )}
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View style={styles.sectionBar} />
          <Text style={styles.sectionTitle}>Data Pengguna</Text>
          <TouchableOpacity onPress={() => {
            // @ts-ignore
            router.push("/(superadmin)/users")
          }}>
            <Text style={styles.seeAll}>Kelola</Text>
          </TouchableOpacity>
        </View>
        {users.slice(0, 5).map((item: any, i: number) => (
          <View key={i} style={styles.userCard}>
            <View style={[styles.userAvatar, {
              backgroundColor: item.role === "super_admin" ? "#7C3AED" : item.role === "admin" ? "#B22222" : "#059669"
            }]}>
              <Text style={styles.userAvatarText}>{item.name?.charAt(0)?.toUpperCase()}</Text>
            </View>
            <View style={styles.userInfo}>
              <Text style={styles.userName}>{item.name}</Text>
              <Text style={styles.userEmail}>{item.email}</Text>
            </View>
            <View style={[styles.roleBadge, {
              backgroundColor: item.role === "super_admin" ? "#EDE9FE" : item.role === "admin" ? "#F5D5D5" : "#D1FAE5"
            }]}>
              <Text style={[styles.roleText, {
                color: item.role === "super_admin" ? "#7C3AED" : item.role === "admin" ? "#B22222" : "#059669"
              }]}>{item.role?.replace(/_/g," ")}</Text>
            </View>
          </View>
        ))}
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
  statCard: { flex:1, minWidth:"45%", backgroundColor:"white", borderRadius:16, padding:16, borderWidth:1.5, borderColor:R.light, gap:6, elevation:2 },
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
  actCard: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:14, padding:14, marginBottom:8, borderWidth:1.5, borderColor:R.light, gap:12, elevation:1 },
  actAvatar: { width:36, height:36, borderRadius:18, backgroundColor:R.main, justifyContent:"center", alignItems:"center" },
  actAvatarText: { color:"white", fontWeight:"800", fontSize:14 },
  actInfo: { flex:1 },
  actName: { fontSize:13, fontWeight:"700", color:R.text, marginBottom:2 },
  actAction: { fontSize:12, color:"#6b7280" },
  userCard: { flexDirection:"row", alignItems:"center", backgroundColor:"white", borderRadius:14, padding:14, marginBottom:8, borderWidth:1.5, borderColor:R.light, gap:12, elevation:1 },
  userAvatar: { width:40, height:40, borderRadius:20, justifyContent:"center", alignItems:"center" },
  userAvatarText: { color:"white", fontWeight:"800", fontSize:16 },
  userInfo: { flex:1 },
  userName: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:2 },
  userEmail: { fontSize:12, color:"#6b7280" },
  roleBadge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  roleText: { fontSize:11, fontWeight:"700", textTransform:"capitalize" },
})