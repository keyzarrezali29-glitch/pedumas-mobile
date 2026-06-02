import { useState } from "react"
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator } from "react-native"
import axios from "axios"
import Toast from "react-native-toast-message"
import { useRouter } from "expo-router"
import { BASE_URL } from "../constants/api"

const R = { dark:"#7B0D1E", main:"#B22222", mid:"#CD5C5C", soft:"#E8A0A0", light:"#F5D5D5" }

export default function Register() {
  const router = useRouter()
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Toast.show({ type:"error", text1:"Semua field wajib diisi" })
      return
    }
    setLoading(true)
    try {
      await axios.post(`${BASE_URL}/api/auth/register`, { name, email, password })
      Toast.show({ type:"success", text1:"Registrasi berhasil!", text2:"Silahkan login" })
      router.replace("/login")
    } catch (err: any) {
      Toast.show({ type:"error", text1:"Registrasi gagal", text2: err.response?.data?.message || "Coba lagi" })
    } finally { setLoading(false) }
  }

  return (
    <KeyboardAvoidingView style={{ flex:1 }} behavior={Platform.OS === "ios" ? "padding" : "height"}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

        <View style={styles.hero}>
          <View style={styles.logoBox}><Text style={styles.logoText}>P</Text></View>
          <Text style={styles.appName}>PEDUMAS</Text>
          <Text style={styles.appSub}>Pengaduan Masyarakat</Text>
        </View>

        <View style={styles.card}>
          <Text style={styles.title}>Daftar Akun</Text>
          <Text style={styles.subtitle}>Buat akun untuk mulai melapor</Text>

          <View style={styles.inputGroup}>
            <Text style={styles.label}>Nama Lengkap</Text>
            <TextInput style={styles.input} placeholder="Masukkan nama" placeholderTextColor="#bca0a0" value={name} onChangeText={setName} autoCapitalize="words" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Email</Text>
            <TextInput style={styles.input} placeholder="Masukkan email" placeholderTextColor="#bca0a0" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
          </View>
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Password</Text>
            <TextInput style={styles.input} placeholder="Masukkan password" placeholderTextColor="#bca0a0" value={password} onChangeText={setPassword} secureTextEntry />
          </View>

          <TouchableOpacity style={[styles.btn, loading && { opacity:.7 }]} onPress={handleRegister} disabled={loading}>
            {loading ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Daftar Sekarang</Text>}
          </TouchableOpacity>

          <TouchableOpacity onPress={() => router.push("/login")} style={styles.linkWrap}>
            <Text style={styles.linkText}>Sudah punya akun? <Text style={styles.link}>Masuk</Text></Text>
          </TouchableOpacity>
        </View>

      </ScrollView>
    </KeyboardAvoidingView>
  )
}

const styles = StyleSheet.create({
  container: { flexGrow:1, backgroundColor:"#FDF5F5" },
  hero: { backgroundColor:R.dark, paddingTop:80, paddingBottom:60, alignItems:"center", borderBottomLeftRadius:40, borderBottomRightRadius:40, shadowColor:R.dark, shadowOffset:{width:0,height:8}, shadowOpacity:.4, shadowRadius:16, elevation:10 },
  logoBox: { width:72, height:72, borderRadius:20, backgroundColor:"rgba(255,255,255,.2)", justifyContent:"center", alignItems:"center", marginBottom:12 },
  logoText: { color:"white", fontSize:36, fontWeight:"800" },
  appName: { color:"white", fontSize:28, fontWeight:"800", letterSpacing:2 },
  appSub: { color:"rgba(255,255,255,.7)", fontSize:13, marginTop:4 },
  card: { margin:20, marginTop:-20, backgroundColor:"white", borderRadius:24, padding:24, shadowColor:"#000", shadowOffset:{width:0,height:4}, shadowOpacity:.08, shadowRadius:16, elevation:6 },
  title: { fontSize:24, fontWeight:"800", color:"#1a0505", marginBottom:6 },
  subtitle: { fontSize:14, color:"#7a3535", marginBottom:24 },
  inputGroup: { marginBottom:16 },
  label: { fontSize:14, fontWeight:"600", color:"#1a0505", marginBottom:8 },
  input: { backgroundColor:"#FDF5F5", borderWidth:1.5, borderColor:"#F5D5D5", borderRadius:12, padding:14, fontSize:15, color:"#1a0505" },
  btn: { backgroundColor:R.main, borderRadius:14, padding:16, alignItems:"center", marginTop:8, shadowColor:R.main, shadowOffset:{width:0,height:6}, shadowOpacity:.35, shadowRadius:12, elevation:6 },
  btnText: { color:"white", fontSize:16, fontWeight:"700" },
  linkWrap: { marginTop:20, alignItems:"center" },
  linkText: { color:"#7a3535", fontSize:14 },
  link: { color:R.main, fontWeight:"700" },
})