import { useEffect } from "react"
import { useRouter } from "expo-router"
import { View, ActivityIndicator } from "react-native"
import { getToken } from "../utils/storage"

export default function Index() {
  const router = useRouter()

  useEffect(() => {
    const check = async () => {
      const token = await getToken()
      if (token) {
        router.replace("/(tabs)/dashboard")
      } else {
        router.replace("/login")
      }
    }
    check()
  }, [])

  return (
    <View style={{ flex:1, justifyContent:"center", alignItems:"center", backgroundColor:"#7B0D1E" }}>
      <ActivityIndicator size="large" color="white" />
    </View>
  )
}