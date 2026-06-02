import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"

const R = { dark:"#7B0D1E", main:"#B22222", light:"#F5D5D5" }

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: R.dark },
      headerTintColor: "white",
      headerTitleStyle: { fontWeight:"800", fontSize:18 },
      tabBarActiveTintColor: R.main,
      tabBarInactiveTintColor: "#aaa",
      tabBarStyle: {
        backgroundColor:"white", borderTopColor:R.light,
        borderTopWidth:1.5, height:68, paddingBottom:10, paddingTop:6,
      },
      tabBarLabelStyle: { fontSize:11, fontWeight:"700" },
    }}>
      <Tabs.Screen name="dashboard" options={{
        headerTitle:"PEDUMAS", tabBarLabel:"Dashboard",
        tabBarIcon:({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="reports" options={{
        headerTitle:"Laporan Saya", tabBarLabel:"Laporan",
        tabBarIcon:({ color, size }) => <Ionicons name="document-text-outline" size={size} color={color} />,
      }} />
      <Tabs.Screen name="create" options={{
        headerTitle:"Buat Laporan", tabBarLabel:"Buat",
        tabBarIcon:({ color, size, focused }) => (
          <Ionicons name="add-circle" size={focused ? 36 : 30} color={focused ? R.main : "#aaa"} />
        ),
      }} />
      <Tabs.Screen name="profile" options={{
        headerTitle:"Profile Saya", tabBarLabel:"Profile",
        tabBarIcon:({ color, size }) => <Ionicons name="person-outline" size={size} color={color} />,
      }} />
    </Tabs>
  )
}