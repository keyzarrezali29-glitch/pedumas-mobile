import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, Image, TextInput, TouchableOpacity, ActivityIndicator, RefreshControl, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useLocalSearchParams, useRouter } from "expo-router"
import { getToken, getUser } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"
import Toast from "react-native-toast-message"

const R = { dark:"#7B0D1E", main:"#B22222", mid:"#CD5C5C", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

const statusColor = (s: string) => {
  if (s==="approved") return { bg:"#D1FAE5", text:"#059669" }
  if (s==="rejected") return { bg:"#FEE2E2", text:"#DC2626" }
  return { bg:"#FEF3C7", text:"#D97706" }
}

export default function DetailReport() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const [report, setReport] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [comment, setComment] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [refreshing, setRefreshing] = useState(false)
  const [currentUser, setCurrentUser] = useState<any>(null)

  const fetchAll = async () => {
    try {
      const u = await getUser()
      setCurrentUser(u)
      const [repRes, comRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/laporan/${id}`),
        axios.get(`${BASE_URL}/api/comment/${id}`)
      ])
      setReport(repRes.data)
      setComments(comRes.data)
    } catch (err) { console.log(err) }
    finally { setLoading(false); setRefreshing(false) }
  }

  useEffect(() => { fetchAll() }, [id])

  const sendComment = async () => {
    if (!comment.trim()) { Toast.show({ type:"error", text1:"Komentar wajib diisi" }); return }
    setSending(true)
    try {
      const token = await getToken()
      await axios.post(`${BASE_URL}/api/comment`, {
        laporan_id: Number(id), comment: comment.trim(), parent_id: null
      }, { headers: { Authorization:`Bearer ${token}`, "Content-Type":"application/json" } })
      setComment("")
      Toast.show({ type:"success", text1:"Komentar terkirim!" })
      fetchAll()
    } catch { Toast.show({ type:"error", text1:"Gagal kirim komentar" }) }
    finally { setSending(false) }
  }

  const handleDelete = () => {
    Alert.alert("Hapus Laporan", "Yakin ingin menghapus laporan ini?", [
      { text:"Batal", style:"cancel" },
      { text:"Hapus", style:"destructive", onPress: async () => {
        try {
          const token = await getToken()
          await axios.delete(`${BASE_URL}/api/laporan/${id}`, { headers: { Authorization:`Bearer ${token}` } })
          Toast.show({ type:"success", text1:"Laporan berhasil dihapus" })
          router.back()
        } catch { Toast.show({ type:"error", text1:"Gagal menghapus laporan" }) }
      }}
    ])
  }

  if (loading) return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#FDF5F5" }}>
      <ActivityIndicator size="large" color={R.main} />
    </View>
  )
  if (!report) return null

  const sc = statusColor(report.status)
  const isOwner = currentUser && String(currentUser.id) === String(report.user_id)

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => { setRefreshing(true); fetchAll() }} tintColor={R.main} />}
    >
      {/* IMAGE */}
      {report.image && (
        <Image source={{ uri:`${BASE_URL}/uploads/${report.image}` }} style={styles.image} />
      )}

      {/* DETAIL CARD */}
      <View style={styles.card}>

        {/* TITLE ROW */}
        <View style={styles.titleRow}>
          <Text style={styles.title}>{report.title}</Text>
          <View style={[styles.badge, { backgroundColor:sc.bg }]}>
            <Text style={[styles.badgeText, { color:sc.text }]}>{report.status}</Text>
          </View>
        </View>

        {/* EDIT & DELETE — hanya pemilik */}
        {isOwner && (
          <View style={styles.actionRow}>
            <TouchableOpacity style={styles.editBtn} onPress={() => router.push(`/edit/${id}` as any)}>
              <Ionicons name="create-outline" size={16} color={R.main} />
              <Text style={styles.editBtnText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
              <Ionicons name="trash-outline" size={16} color="#DC2626" />
              <Text style={styles.deleteBtnText}>Hapus</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* META */}
        <View style={styles.metaGrid}>
          <View style={styles.metaItem}>
            <Ionicons name="person-outline" size={13} color={R.main} />
            <View>
              <Text style={styles.metaLabel}>Pelapor</Text>
              <Text style={styles.metaValue}>{report.name}</Text>
            </View>
          </View>
          <View style={styles.metaItem}>
            <Ionicons name="pricetag-outline" size={13} color={R.main} />
            <View>
              <Text style={styles.metaLabel}>Kategori</Text>
              <Text style={styles.metaValue}>{report.category_name || "-"}</Text>
            </View>
          </View>
        </View>

        {/* TANGGAL */}
        <View style={styles.dateBox}>
          <Ionicons name="calendar-outline" size={16} color={R.main} />
          <View>
            <Text style={styles.metaLabel}>Tanggal Laporan</Text>
            <Text style={styles.metaValue}>
              {new Date(report.created_at).toLocaleDateString("id-ID", { weekday:"long", day:"numeric", month:"long", year:"numeric" })}
            </Text>
          </View>
        </View>

        {/* DESKRIPSI */}
        <View style={styles.descBox}>
          <Text style={styles.descLabel}>Deskripsi Laporan</Text>
          <Text style={styles.descText}>{report.description}</Text>
        </View>

        {/* LOKASI */}
        {report.location && (
          <View style={styles.locationBox}>
            <Ionicons name="location-outline" size={16} color={R.main} />
            <Text style={styles.locationText} numberOfLines={1}>{report.location}</Text>
          </View>
        )}

        {/* RESPON ADMIN */}
        {report.response && (
          <View style={styles.responseBox}>
            <View style={styles.responseHeader}>
              <Ionicons name="shield-checkmark-outline" size={14} color="#059669" />
              <Text style={styles.responseLabel}>Tanggapan Admin</Text>
            </View>
            <Text style={styles.responseText}>{report.response}</Text>
          </View>
        )}
      </View>

      {/* KOMENTAR */}
      <View style={styles.card}>
        <View style={styles.commentTitleRow}>
          <View style={styles.sectionBar} />
          <Text style={styles.commentTitle}>Komentar ({comments.length})</Text>
        </View>

        {/* INPUT */}
        <View style={styles.commentInput}>
          <TextInput
            style={styles.commentBox}
            placeholder="Tulis komentar..."
            placeholderTextColor="#bca0a0"
            value={comment}
            onChangeText={setComment}
            multiline
          />
          <TouchableOpacity style={[styles.sendBtn, sending && { opacity:.7 }]} onPress={sendComment} disabled={sending}>
            {sending
              ? <ActivityIndicator color="white" size="small" />
              : <Ionicons name="send" size={18} color="white" />
            }
          </TouchableOpacity>
        </View>

        {/* LIST KOMENTAR */}
        {comments.length > 0 ? comments.map((item: any) => (
          <View key={item.id} style={styles.commentCard}>
            <View style={styles.commentAvatar}>
              <Text style={styles.commentAvatarText}>{item.name?.charAt(0)?.toUpperCase()}</Text>
            </View>
            <View style={{ flex:1 }}>
              <Text style={styles.commentName}>{item.name}</Text>
              <Text style={styles.commentText}>{item.comment}</Text>
              {item.created_at && (
                <Text style={styles.commentDate}>{new Date(item.created_at).toLocaleString("id-ID")}</Text>
              )}
            </View>
          </View>
        )) : (
          <View style={styles.emptyComment}>
            <Ionicons name="chatbubble-outline" size={32} color={R.soft} />
            <Text style={styles.emptyCommentText}>Belum ada komentar</Text>
            <Text style={styles.emptyCommentSub}>Jadilah yang pertama berkomentar</Text>
          </View>
        )}
      </View>

    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  image: { width:"100%", height:220, resizeMode:"cover" },
  card: { backgroundColor:"white", borderRadius:20, padding:20, margin:16, marginTop:12, borderWidth:1.5, borderColor:R.light, shadowColor:"#000", shadowOffset:{width:0,height:4}, shadowOpacity:.06, shadowRadius:12, elevation:4 },
  titleRow: { flexDirection:"row", justifyContent:"space-between", alignItems:"flex-start", marginBottom:12, gap:12 },
  title: { fontSize:20, fontWeight:"800", color:R.text, flex:1, lineHeight:28 },
  badge: { paddingHorizontal:12, paddingVertical:5, borderRadius:100, flexShrink:0 },
  badgeText: { fontSize:12, fontWeight:"700" },
  actionRow: { flexDirection:"row", gap:10, marginBottom:16 },
  editBtn: { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:R.light, paddingHorizontal:16, paddingVertical:8, borderRadius:10, borderWidth:1.5, borderColor:R.soft },
  editBtnText: { color:R.main, fontSize:13, fontWeight:"700" },
  deleteBtn: { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:"#FEE2E2", paddingHorizontal:16, paddingVertical:8, borderRadius:10, borderWidth:1.5, borderColor:"#FECACA" },
  deleteBtnText: { color:"#DC2626", fontSize:13, fontWeight:"700" },
  metaGrid: { flexDirection:"row", gap:12, marginBottom:12 },
  metaItem: { flex:1, flexDirection:"row", alignItems:"flex-start", gap:8, backgroundColor:"#FDF5F5", borderRadius:12, padding:12 },
  dateBox: { flexDirection:"row", alignItems:"flex-start", gap:10, backgroundColor:"#FDF5F5", borderRadius:12, padding:12, marginBottom:12 },
  metaLabel: { fontSize:11, color:R.muted, fontWeight:"600", marginBottom:2 },
  metaValue: { fontSize:14, color:R.text, fontWeight:"700" },
  descBox: { backgroundColor:"#FDF5F5", borderRadius:12, padding:14, marginBottom:12 },
  descLabel: { fontSize:13, fontWeight:"700", color:R.muted, marginBottom:8 },
  descText: { fontSize:14, color:R.text, lineHeight:22 },
  locationBox: { flexDirection:"row", alignItems:"center", gap:8, backgroundColor:"#FDF5F5", borderRadius:12, padding:12, marginBottom:4 },
  locationText: { fontSize:13, color:R.main, fontWeight:"600", flex:1 },
  responseBox: { backgroundColor:"#D1FAE5", borderRadius:12, padding:14, marginTop:8, borderLeftWidth:3, borderLeftColor:"#059669" },
  responseHeader: { flexDirection:"row", alignItems:"center", gap:6, marginBottom:8 },
  responseLabel: { fontSize:12, fontWeight:"700", color:"#059669" },
  responseText: { fontSize:14, color:R.text, lineHeight:22 },
  commentTitleRow: { flexDirection:"row", alignItems:"center", gap:10, marginBottom:16 },
  sectionBar: { width:4, height:20, borderRadius:4, backgroundColor:R.main },
  commentTitle: { fontSize:17, fontWeight:"800", color:R.text },
  commentInput: { flexDirection:"row", gap:10, marginBottom:16, alignItems:"flex-end" },
  commentBox: { flex:1, backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, padding:12, fontSize:14, color:R.text, maxHeight:100 },
  sendBtn: { backgroundColor:R.main, borderRadius:12, padding:14, justifyContent:"center", alignItems:"center", shadowColor:R.main, shadowOffset:{width:0,height:4}, shadowOpacity:.3, shadowRadius:8, elevation:4 },
  commentCard: { flexDirection:"row", gap:12, padding:12, backgroundColor:"#FDF5F5", borderRadius:14, marginBottom:10 },
  commentAvatar: { width:36, height:36, borderRadius:10, backgroundColor:R.main, justifyContent:"center", alignItems:"center", flexShrink:0 },
  commentAvatarText: { color:"white", fontWeight:"800", fontSize:15 },
  commentName: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:4 },
  commentText: { fontSize:13, color:R.muted, lineHeight:20 },
  commentDate: { fontSize:11, color:R.soft, marginTop:4 },
  emptyComment: { alignItems:"center", padding:28, gap:8 },
  emptyCommentText: { color:R.text, fontSize:15, fontWeight:"700" },
  emptyCommentSub: { color:R.muted, fontSize:13 },
})