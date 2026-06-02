import { useState, useEffect } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ScrollView, Image, ActivityIndicator, KeyboardAvoidingView, Platform } from "react-native"
import { Ionicons } from "@expo/vector-icons"
import * as ImagePicker from "expo-image-picker"
import * as Location from "expo-location"
import axios from "axios"
import Toast from "react-native-toast-message"
import { useRouter } from "expo-router"
import { getToken } from "../../utils/storage"
import { BASE_URL } from "../../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", mid:"#CD5C5C", soft:"#E8A0A0", light:"#F5D5D5", text:"#1a0505", muted:"#7a3535" }

export default function Create() {
  const router = useRouter()
  const [title, setTitle] = useState("")
  const [description, setDescription] = useState("")
  const [categoryId, setCategoryId] = useState("")
  const [location, setLocation] = useState("")
  const [image, setImage] = useState<any>(null)
  const [categories, setCategories] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [gpsLoading, setGpsLoading] = useState(false)

  useEffect(() => {
    axios.get(`${BASE_URL}/api/categories`).then(res => setCategories(res.data)).catch(console.log)
  }, [])

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync()
    if (status !== "granted") { Toast.show({ type:"error", text1:"Izin galeri diperlukan" }); return }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true, quality: 0.8
    })
    if (!result.canceled) setImage(result.assets[0])
  }

  const getLocation = async () => {
    setGpsLoading(true)
    try {
      const { status } = await Location.requestForegroundPermissionsAsync()
      if (status !== "granted") {
        Toast.show({ type:"error", text1:"Izin lokasi diperlukan" })
        setGpsLoading(false)
        return
      }
      const loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High })
      const { latitude, longitude } = loc.coords
      const mapsUrl = `https://www.google.com/maps?q=${latitude},${longitude}`
      setLocation(mapsUrl)
      Toast.show({ type:"success", text1:"Lokasi berhasil diambil!" })
    } catch {
      Toast.show({ type:"error", text1:"Gagal mengambil lokasi", text2:"Pastikan GPS aktif" })
    } finally { setGpsLoading(false) }
  }

  const handleSubmit = async () => {
    if (!title.trim() || !description.trim() || !categoryId) {
      Toast.show({ type:"error", text1:"Judul, deskripsi, dan kategori wajib diisi" })
      return
    }
    setLoading(true)
    try {
      const token = await getToken()
      const formData = new FormData()
      formData.append("title", title.trim())
      formData.append("description", description.trim())
      formData.append("category_id", categoryId)
      if (location) formData.append("location", location)
      if (image) formData.append("image", { uri:image.uri, type:"image/jpeg", name:"laporan.jpg" } as any)
      await axios.post(`${BASE_URL}/api/laporan`, formData, {
        headers: { Authorization:`Bearer ${token}`, "Content-Type":"multipart/form-data" }
      })
      Toast.show({ type:"success", text1:"Laporan berhasil dibuat!" })
      setTitle(""); setDescription(""); setCategoryId(""); setLocation(""); setImage(null)
      router.push("/(tabs)/reports")
    } catch (err: any) {
      Toast.show({ type:"error", text1:"Gagal membuat laporan", text2: err.response?.data?.message || "" })
    } finally { setLoading(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView style={styles.container} contentContainerStyle={{ padding:16 }} keyboardShouldPersistTaps="handled">

        {/* HERO */}
        <View style={styles.hero}>
          <View style={styles.heroBadge}>
            <Ionicons name="document-text-outline" size={12} color="rgba(255,255,255,.8)" />
            <Text style={styles.heroBadgeText}>PEDUMAS REPORT SYSTEM</Text>
          </View>
          <Text style={styles.heroTitle}>Buat Laporan Baru</Text>
          <Text style={styles.heroDesc}>Laporkan masalah dengan mudah, cepat, dan akurat.</Text>
        </View>

        <View style={styles.card}>

          {/* JUDUL */}
          <View style={styles.field}>
            <Text style={styles.label}>Judul Pengaduan <Text style={{ color:R.main }}>*</Text></Text>
            <View style={styles.inputWrap}>
              <Ionicons name="document-text-outline" size={18} color={R.soft} style={{ marginRight:8 }} />
              <TextInput
                style={styles.input}
                placeholder="Contoh: Jalan Rusak di RT 03"
                placeholderTextColor="#bca0a0"
                value={title}
                onChangeText={setTitle}
              />
            </View>
          </View>

          {/* KATEGORI */}
          <View style={styles.field}>
            <Text style={styles.label}>Kategori <Text style={{ color:R.main }}>*</Text></Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop:4 }}>
              {categories.map((cat: any) => (
                <TouchableOpacity key={cat.id} onPress={() => setCategoryId(String(cat.id))}
                  style={[styles.catChip, categoryId===String(cat.id) && styles.catChipActive]}>
                  <Text style={[styles.catChipText, categoryId===String(cat.id) && styles.catChipTextActive]}>
                    {cat.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* DESKRIPSI */}
          <View style={styles.field}>
            <Text style={styles.label}>Deskripsi <Text style={{ color:R.main }}>*</Text></Text>
            <TextInput
              style={styles.textarea}
              placeholder="Jelaskan masalah secara detail..."
              placeholderTextColor="#bca0a0"
              value={description}
              onChangeText={setDescription}
              multiline
              textAlignVertical="top"
            />
          </View>

          {/* LOKASI GPS */}
          <View style={styles.field}>
            <Text style={styles.label}>Lokasi Kejadian</Text>

            {/* TOMBOL GPS */}
            <TouchableOpacity
              style={[styles.gpsBtn, gpsLoading && { opacity:.7 }]}
              onPress={getLocation}
              disabled={gpsLoading}
            >
              {gpsLoading ? (
                <ActivityIndicator color="white" size="small" />
              ) : (
                <Ionicons name="location" size={18} color="white" />
              )}
              <Text style={styles.gpsBtnText}>
                {gpsLoading ? "Mengambil lokasi..." : "Ambil Lokasi GPS Sekarang"}
              </Text>
            </TouchableOpacity>

            {/* TAMPILKAN JIKA SUDAH ADA LOKASI */}
            {location ? (
              <View style={styles.locationResult}>
                <Ionicons name="checkmark-circle" size={16} color="#059669" />
                <Text style={styles.locationResultText} numberOfLines={2}>{location}</Text>
                <TouchableOpacity onPress={() => setLocation("")}>
                  <Ionicons name="close-circle" size={18} color={R.soft} />
                </TouchableOpacity>
              </View>
            ) : (
              <View style={styles.locationManual}>
                <Text style={styles.locationManualLabel}>Atau ketik manual:</Text>
                <TextInput
                  style={styles.inputSmall}
                  placeholder="https://maps.google.com/..."
                  placeholderTextColor="#bca0a0"
                  value={location}
                  onChangeText={setLocation}
                />
              </View>
            )}
          </View>

          {/* FOTO */}
          <View style={styles.field}>
            <Text style={styles.label}>Foto Laporan</Text>
            <TouchableOpacity style={styles.uploadBox} onPress={pickImage}>
              {image ? (
                <Image source={{ uri:image.uri }} style={styles.previewImg} />
              ) : (
                <View style={styles.uploadPlaceholder}>
                  <Ionicons name="camera-outline" size={36} color={R.soft} />
                  <Text style={styles.uploadText}>Tap untuk pilih foto</Text>
                  <Text style={styles.uploadHint}>JPG, PNG — Max 5MB</Text>
                </View>
              )}
            </TouchableOpacity>
            {image && (
              <TouchableOpacity onPress={() => setImage(null)} style={styles.removeImg}>
                <Ionicons name="close-circle" size={16} color="#DC2626" />
                <Text style={styles.removeImgText}>Hapus foto</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* SUBMIT */}
          <TouchableOpacity
            style={[styles.btn, loading && { opacity:.7 }]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <>
                <Ionicons name="send-outline" size={20} color="white" />
                <Text style={styles.btnText}>Kirim Laporan</Text>
              </>
            )}
          </TouchableOpacity>

        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flex:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, borderRadius:20, padding:24, marginBottom:16, shadowColor:R.dark, shadowOffset:{width:0,height:8}, shadowOpacity:.3, shadowRadius:16, elevation:8 },
  heroBadge: { flexDirection:"row", alignItems:"center", gap:6, backgroundColor:"rgba(255,255,255,.2)", paddingHorizontal:12, paddingVertical:5, borderRadius:100, alignSelf:"flex-start", marginBottom:12 },
  heroBadgeText: { color:"rgba(255,255,255,.8)", fontSize:11, fontWeight:"700", letterSpacing:1 },
  heroTitle: { color:"white", fontSize:26, fontWeight:"800", marginBottom:6 },
  heroDesc: { color:"rgba(255,255,255,.7)", fontSize:13, lineHeight:20 },
  card: { backgroundColor:"white", borderRadius:20, padding:20, borderWidth:1.5, borderColor:R.light, shadowColor:"#000", shadowOffset:{width:0,height:4}, shadowOpacity:.06, shadowRadius:12, elevation:4 },
  field: { marginBottom:20 },
  label: { fontSize:14, fontWeight:"700", color:R.text, marginBottom:8 },
  inputWrap: { flexDirection:"row", alignItems:"center", backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, paddingHorizontal:14 },
  input: { flex:1, paddingVertical:13, fontSize:15, color:R.text },
  textarea: { backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, padding:14, fontSize:15, color:R.text, height:130 },
  inputSmall: { backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, borderRadius:12, padding:12, fontSize:14, color:R.text, marginTop:8 },
  catChip: { paddingHorizontal:16, paddingVertical:8, borderRadius:100, backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:R.light, marginRight:8 },
  catChipActive: { backgroundColor:R.main, borderColor:R.main },
  catChipText: { fontSize:13, fontWeight:"600", color:R.muted },
  catChipTextActive: { color:"white" },
  gpsBtn: { flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, backgroundColor:R.main, padding:14, borderRadius:14, shadowColor:R.main, shadowOffset:{width:0,height:4}, shadowOpacity:.3, shadowRadius:8, elevation:4 },
  gpsBtnText: { color:"white", fontWeight:"700", fontSize:15 },
  locationResult: { flexDirection:"row", alignItems:"center", gap:8, backgroundColor:"#D1FAE5", borderRadius:12, padding:12, marginTop:10, borderWidth:1.5, borderColor:"#A7F3D0" },
  locationResultText: { flex:1, fontSize:12, color:"#065F46", fontWeight:"600" },
  locationManual: { marginTop:10 },
  locationManualLabel: { fontSize:12, color:R.muted, marginBottom:4 },
  uploadBox: { borderWidth:2, borderColor:R.soft, borderStyle:"dashed", borderRadius:16, overflow:"hidden", backgroundColor:"#FDF5F5", minHeight:130 },
  uploadPlaceholder: { alignItems:"center", justifyContent:"center", padding:28, gap:8 },
  uploadText: { color:R.muted, fontSize:14, fontWeight:"600" },
  uploadHint: { color:R.soft, fontSize:12 },
  previewImg: { width:"100%", height:200, borderRadius:14 },
  removeImg: { flexDirection:"row", alignItems:"center", gap:4, marginTop:8 },
  removeImgText: { color:"#DC2626", fontSize:12, fontWeight:"600" },
  btn: { backgroundColor:R.main, borderRadius:14, padding:16, flexDirection:"row", alignItems:"center", justifyContent:"center", gap:10, shadowColor:R.main, shadowOffset:{width:0,height:6}, shadowOpacity:.35, shadowRadius:12, elevation:6 },
  btnText: { color:"white", fontSize:16, fontWeight:"700" },
})