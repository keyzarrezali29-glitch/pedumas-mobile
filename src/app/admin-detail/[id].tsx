import { useEffect, useState } from "react"
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, TextInput, Image } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useRouter, useLocalSearchParams } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function AdminDetail() {
  const { id } = useLocalSearchParams()
  const router = useRouter()
  const [laporan, setLaporan] = useState<any>(null)
  const [comments, setComments] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [comment, setComment] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [updatingStatus, setUpdatingStatus] = useState(false)

  useEffect(() => { fetchDetail() }, [id])

  const fetchDetail = async () => {
    try {
      const token = await getToken()
      const headers = { Authorization: `Bearer ${token}` }
      const [laporanRes, commentRes] = await Promise.all([
        axios.get(`${BASE_URL}/api/laporan/${id}`, { headers }),
        axios.get(`${BASE_URL}/api/comment/${id}`, { headers }),
      ])
      setLaporan(laporanRes.data)
      setComments(Array.isArray(commentRes.data) ? commentRes.data : [])
    } catch (err) {
      console.log(err)
    } finally {
      setLoading(false)
    }
  }

  const updateStatus = async (status: string) => {
    if (!confirm(`Ubah status jadi "${status}"?`)) return
    setUpdatingStatus(true)
    try {
      const token = await getToken()
      await axios.put(`${BASE_URL}/api/laporan/status/${id}`, { status, response: "" }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      fetchDetail()
    } catch {
      alert("Gagal update status")
    } finally {
      setUpdatingStatus(false)
    }
  }

  const submitComment = async () => {
    if (!comment.trim()) return
    setSubmitting(true)
    try {
      const token = await getToken()
      await axios.post(`${BASE_URL}/api/comment`, {
        laporan_id: id,
        comment: comment.trim()
      }, {
        headers: { Authorization: `Bearer ${token}` }
      })
      setComment("")
      fetchDetail()
    } catch {
      alert("Gagal kirim tanggapan")
    } finally {
      setSubmitting(false)
    }
  }

  const statusColor = (s: string) => s === "approved" ? "#059669" : s === "rejected" ? "#DC2626" : "#D97706"
  const statusBg    = (s: string) => s === "approved" ? "#D1FAE5" : s === "rejected" ? "#FEE2E2" : "#FEF3C7"

  if (loading) return <ActivityIndicator style={{ flex:1, marginTop:100 }} color={R.main} />
  if (!laporan) return <View style={{ flex:1, justifyContent:"center", alignItems:"center" }}><Text>Laporan tidak ditemukan</Text></View>

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ paddingBottom:40 }}>
      <View style={styles.hero}>
        <TouchableOpacity onPress={() => {
          if (window.history.length > 1) {
            router.back()
          } else {
            // @ts-ignore
            router.replace("/(admin)/laporan")
          }
        }} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={20} color="white" />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>
        <Text style={styles.heroTitle} numberOfLines={2}>{laporan.title}</Text>
        <View style={[styles.statusBadge, { backgroundColor: statusBg(laporan.status) }]}>
          <Text style={[styles.statusText, { color: statusColor(laporan.status) }]}>{laporan.status}</Text>
        </View>
      </View>

      <View style={{ padding:16, gap:16 }}>

        {/* INFO */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Informasi Laporan</Text>
          </View>
          {[
            { icon:"person-outline",   label:"Pelapor",  value: laporan.name || "User" },
            { icon:"grid-outline",     label:"Kategori", value: laporan.category_name || "-" },
            { icon:"location-outline", label:"Lokasi",   value: laporan.location || "Tidak ada" },
            { icon:"calendar-outline", label:"Tanggal",  value: new Date(laporan.created_at).toLocaleDateString("id-ID", { day:"numeric", month:"long", year:"numeric" }) },
          ].map((item, i) => (
            <View key={i} style={styles.infoRow}>
              <Ionicons name={item.icon as any} size={16} color={R.soft} style={{ width:22 }} />
              <Text style={styles.infoLabel}>{item.label}</Text>
              <Text style={styles.infoValue} numberOfLines={2}>{item.value}</Text>
            </View>
          ))}
        </View>

        {/* DESKRIPSI */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Deskripsi</Text>
          </View>
          <Text style={styles.desc}>{laporan.description}</Text>
        </View>

        {/* FOTO */}
        {laporan.image && (
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.sectionBar} />
              <Text style={styles.cardTitle}>Foto Laporan</Text>
            </View>
            <Image
              source={{ uri:`${BASE_URL}/uploads/${laporan.image}` }}
              style={{ width:"100%", height:200, borderRadius:12 }}
              resizeMode="cover"
            />
          </View>
        )}

        {/* UBAH STATUS */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Ubah Status</Text>
          </View>
          <View style={styles.statusActions}>
            {laporan.status !== "pending" && (
              <TouchableOpacity style={[styles.statusBtn, { backgroundColor:"#FEF3C7", borderColor:"#FDE68A" }]}
                onPress={() => updateStatus("pending")} disabled={updatingStatus}>
                <Ionicons name="time-outline" size={16} color="#D97706" />
                <Text style={[styles.statusBtnText, { color:"#D97706" }]}>Pending</Text>
              </TouchableOpacity>
            )}
            {laporan.status !== "approved" && (
              <TouchableOpacity style={[styles.statusBtn, { backgroundColor:"#D1FAE5", borderColor:"#A7F3D0" }]}
                onPress={() => updateStatus("approved")} disabled={updatingStatus}>
                <Ionicons name="checkmark-circle-outline" size={16} color="#059669" />
                <Text style={[styles.statusBtnText, { color:"#059669" }]}>Approve</Text>
              </TouchableOpacity>
            )}
            {laporan.status !== "rejected" && (
              <TouchableOpacity style={[styles.statusBtn, { backgroundColor:"#FEE2E2", borderColor:"#FECACA" }]}
                onPress={() => updateStatus("rejected")} disabled={updatingStatus}>
                <Ionicons name="close-circle-outline" size={16} color="#DC2626" />
                <Text style={[styles.statusBtnText, { color:"#DC2626" }]}>Reject</Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* KOMENTAR */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.sectionBar} />
            <Text style={styles.cardTitle}>Tanggapan ({comments.length})</Text>
          </View>
          {comments.length === 0 ? (
            <Text style={styles.emptyComment}>Belum ada tanggapan</Text>
          ) : (
            comments.map((c: any, i: number) => (
              <View key={i} style={styles.commentItem}>
                <View style={styles.commentAvatar}>
                  <Text style={styles.commentAvatarText}>{c.user_name?.charAt(0)?.toUpperCase() || "?"}</Text>
                </View>
                <View style={styles.commentBody}>
                  <Text style={styles.commentName}>{c.user_name || "User"}</Text>
                  <Text style={styles.commentText}>{c.comment}</Text>
                </View>
              </View>
            ))
          )}
          <View style={styles.commentInput}>
            <TextInput style={styles.input} placeholder="Tulis tanggapan..." placeholderTextColor="#bca0a0"
              value={comment} onChangeText={setComment} multiline />
            <TouchableOpacity style={[styles.sendBtn, submitting && { opacity:.7 }]}
              onPress={submitComment} disabled={submitting}>
              {submitting ? <ActivityIndicator color="white" size="small" /> : <Ionicons name="send" size={18} color="white" />}
            </TouchableOpacity>
          </View>
        </View>

      </View>
    </ScrollView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, padding:24, paddingTop:32, borderBottomLeftRadius:24, borderBottomRightRadius:24, gap:12 },
  backBtn: { flexDirection:"row", alignItems:"center", gap:6, alignSelf:"flex-start", marginBottom:4 },
  backText: { color:"white", fontSize:14, fontWeight:"600" },
  heroTitle: { color:"white", fontSize:22, fontWeight:"800", lineHeight:30 },
  statusBadge: { paddingHorizontal:14, paddingVertical:6, borderRadius:100, alignSelf:"flex-start" },
  statusText: { fontSize:12, fontWeight:"700", textTransform:"capitalize" },
  card: { backgroundColor:"white", borderRadius:16, padding:16, borderWidth:1.5, borderColor:R.light },
  cardHeader: { flexDirection:"row", alignItems:"center", gap:8, marginBottom:14 },
  sectionBar: { width:4, height:18, borderRadius:4, backgroundColor:R.main },
  cardTitle: { fontSize:15, fontWeight:"800", color:R.text },
  infoRow: { flexDirection:"row", alignItems:"flex-start", gap:8, marginBottom:10 },
  infoLabel: { fontSize:13, color:R.muted, fontWeight:"600", width:70 },
  infoValue: { flex:1, fontSize:13, color:R.text, fontWeight:"500" },
  desc: { fontSize:14, color:R.text, lineHeight:22 },
  statusActions: { flexDirection:"row", gap:10, flexWrap:"wrap" },
  statusBtn: { flexDirection:"row", alignItems:"center", gap:6, paddingHorizontal:16, paddingVertical:10, borderRadius:12, borderWidth:1.5 },
  statusBtnText: { fontSize:13, fontWeight:"700" },
  emptyComment: { color:R.muted, fontSize:13, textAlign:"center", paddingVertical:12 },
  commentItem: { flexDirection:"row", gap:10, marginBottom:12 },
  commentAvatar: { width:36, height:36, borderRadius:18, backgroundColor:R.main, justifyContent:"center", alignItems:"center" },
  commentAvatarText: { color:"white", fontWeight:"800", fontSize:14 },
  commentBody: { flex:1, backgroundColor:"#FDF5F5", borderRadius:12, padding:10 },
  commentName: { fontSize:12, fontWeight:"700", color:R.text, marginBottom:3 },
  commentText: { fontSize:13, color:"#4a4a4a", lineHeight:18 },
  commentInput: { flexDirection:"row", gap:10, marginTop:12, alignItems:"flex-end" },
  input: { flex:1, backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, padding:12, fontSize:14, color:R.text, maxHeight:100 },
  sendBtn: { backgroundColor:R.main, borderRadius:12, padding:12 },
})