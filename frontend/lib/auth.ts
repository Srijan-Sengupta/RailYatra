// Default credentials for testing
export const DEFAULT_CREDENTIALS = {
  passenger: { email: "passenger@railyatra.com", password: "passenger123" },
  agent: { email: "agent@railyatra.com", password: "agent123" },
  railway_staff: { email: "staff@railyatra.com", password: "staff123" },
  ticket_checking_staff: { email: "tte@railyatra.com", password: "tte123" },
  admin: { email: "admin@railyatra.com", password: "admin123" },
}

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
