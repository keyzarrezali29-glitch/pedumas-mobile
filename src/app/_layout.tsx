import { Stack } from "expo-router"
import { StatusBar } from "expo-status-bar"
import Toast from "react-native-toast-message"

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="login" />
        <Stack.Screen name="register" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="detail/[id]"
          options={{
            headerShown: true,
            headerTitle: "Detail Laporan",
            headerStyle: { backgroundColor:"#7B0D1E" },
            headerTintColor: "white",
            headerTitleStyle: { fontWeight:"bold" }
          }}
        />
        <Stack.Screen
          name="edit/[id]"
          options={{
            headerShown: true,
            headerTitle: "Edit Laporan",
            headerStyle: { backgroundColor:"#7B0D1E" },
            headerTintColor: "white",
            headerTitleStyle: { fontWeight:"bold" }
          }}
        />
      </Stack>
      <Toast />
    </>
  )
}