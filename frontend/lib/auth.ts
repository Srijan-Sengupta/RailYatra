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

const API_BASE_URL = "http://localhost:8080/api"

export interface LoginRequest {
  username: string // email is used as username
  password: string
}

export interface RegisterRequest {
  name: string
  username: string // email is used as username
  phone: string
  password: string
  role: string
}

export interface AuthResponse {
  token?: string
  user?: any
  message?: string
}

export const login = async (email: string, password: string): Promise<AuthResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: email, // backend uses username but it's actually email
        password,
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Login failed")
    }

    // Store token and user data
    if (data.token) {
      setAuthToken(data.token)
    }
    if (data.user) {
      setUser(data.user)
    }

    return data
  } catch (error) {
    console.error("Login error:", error)
    throw error
  }
}

export const register = async (
  name: string,
  email: string,
  phone: string,
  password: string,
  role: string,
): Promise<AuthResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name,
        username: email, // backend uses username but it's actually email
        phone,
        password,
        role: role.toUpperCase(), // backend expects uppercase role
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Registration failed")
    }

    // Store token and user data
    if (data.token) {
      setAuthToken(data.token)
    }
    if (data.user) {
      setUser(data.user)
    }

    return data
  } catch (error) {
    console.error("Registration error:", error)
    throw error
  }
}
