import { Tabs } from "expo-router"
import { Ionicons } from "@expo/vector-icons"

const R = { dark:"#7B0D1E", main:"#B22222", light:"#F5D5D5" }

export default function SuperAdminLayout() {
  return (
    <Tabs screenOptions={{
      headerStyle: { backgroundColor: R.dark },
      headerTintColor: "white",
      headerTitleStyle: { fontWeight: "800" },
      tabBarActiveTintColor: R.main,
      tabBarInactiveTintColor: "#9ca3af",
      tabBarStyle: { backgroundColor:"white", borderTopWidth:1.5, borderTopColor:R.light, paddingBottom:6, paddingTop:6, height:60 },
      tabBarLabelStyle: { fontSize:11, fontWeight:"700" },
    }}>
      <Tabs.Screen name="dashboard" options={{ title:"Dashboard",
        tabBarIcon: ({ color, size }) => <Ionicons name="grid-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="users" options={{ title:"Kelola User",
        tabBarIcon: ({ color, size }) => <Ionicons name="people-outline" size={size} color={color} /> }} />
      <Tabs.Screen name="profile" options={{ title:"Profile",
        tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" size={size} color={color} /> }} />
    </Tabs>
  )
}