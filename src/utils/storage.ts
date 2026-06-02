import AsyncStorage from "@react-native-async-storage/async-storage"

export const setToken = async (token: string) => {
  await AsyncStorage.setItem("token", token)
}

export const getToken = async (): Promise<string | null> => {
  return await AsyncStorage.getItem("token")
}

export const setUser = async (user: object) => {
  await AsyncStorage.setItem("user", JSON.stringify(user))
}

export const getUser = async (): Promise<any | null> => {
  const raw = await AsyncStorage.getItem("user")
  if (!raw || raw === "undefined") return null
  try { return JSON.parse(raw) } catch { return null }
}

export const clearStorage = async () => {
  await AsyncStorage.removeItem("token")
  await AsyncStorage.removeItem("user")
}