// lib/auth.ts

export const setAuthToken = (token: string) => {
  localStorage.setItem("authToken", token)
}

export const getAuthToken = () => {
  return localStorage.getItem("authToken")
}

export const removeAuthToken = () => {
  localStorage.removeItem("authToken")
}

export const setUser = (user: any) => {
  localStorage.setItem("user", JSON.stringify(user))
}

export const getUser = () => {
  const user = localStorage.getItem("user")
  return user ? JSON.parse(user) : null
}

export const removeUser = () => {
  localStorage.removeItem("user")
}

export const logout = () => {
  removeAuthToken()
  removeUser()
}

export const isAuthenticated = () => {
  return !!getAuthToken()
}