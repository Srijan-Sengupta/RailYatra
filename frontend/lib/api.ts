// API configuration and helper functions
const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8080/api"

// Helper function to get auth token
const getAuthToken = () => {
  if (typeof window !== "undefined") {
    return localStorage.getItem("authToken")
  }
  return null
}

// Helper function to make authenticated requests
const fetchWithAuth = async (url: string, options: RequestInit = {}) => {
  const token = getAuthToken()
  const headers: HeadersInit = {
    "Content-Type": "application/json",
    ...options.headers,
  }

  if (token) {
    headers["Authorization"] = `Bearer ${token}`
  }

  const response = await fetch(`${API_BASE_URL}${url}`, {
    ...options,
    headers,
    credentials: "include",
  })

  return response
}

// Auth API calls
export const authAPI = {
  login: async (email: string, password: string, role: string) => {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: email, // backend uses username but frontend uses email
        password: password, // Explicitly formatted as password: password
        role: role.toUpperCase(),
      }),
    })

    const data = await response.json()

    if (!response.ok) {
      throw new Error(data.message || "Login failed")
    }

    return data
  },

  registerPassenger: async (passengerData: {
    name: string
    email: string
    age: number
    gender: string
    phone: string
    password: string
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        name: passengerData.name,
        username: passengerData.email, // backend uses username
        age: passengerData.age,
        gender: passengerData.gender,
        phone: passengerData.phone,
        password: passengerData.password, // Explicitly formatted as password: password
        role: "PASSENGER",
      }),
    })

    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data,
    }
  },

  registerAgent: async (agentData: {
    licenseId: string
    agencyName: string
    partnerId: string
    email: string
    phone: string
    password: string
    idProof: string
  }) => {
    const response = await fetch(`${API_BASE_URL}/auth/register`, {
      method: "POST",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        licenseId: agentData.licenseId,
        agencyName: agentData.agencyName,
        partnerId: agentData.partnerId,
        username: agentData.email, // backend uses username
        phone: agentData.phone,
        password: agentData.password, // Explicitly formatted as password: password
        idProof: agentData.idProof,
        role: "AGENT",
      }),
    })

    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data,
    }
  },
}

// Booking API calls
export const bookingAPI = {
  searchTrains: async (source: string, destination: string, date: string) => {
    const response = await fetchWithAuth(`/trains/search?source=${source}&destination=${destination}&date=${date}`)
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.trains || [], // Extract trains array from wrapper
    }
  },

  getClassStatus: async (trainId: string, className: string, journeyDate: string) => {
    const response = await fetchWithAuth(
      `/trains/class-status?trainId=${trainId}&className=${className}&date=${journeyDate}`,
    )
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data, // Extract status from data field
    }
  },

  getClassFare: async (
    trainId: string,
    sourceCode: string,
    destCode: string,
    className: string,
    journeyDate: string,
  ) => {
    const response = await fetchWithAuth(
      `/trains/class-fare?trainId=${trainId}&source=${sourceCode}&destination=${destCode}&className=${className}&date=${journeyDate}`,
    )
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data, // Extract fare from data field
    }
  },

  // Book ticket
  bookTicket: async (bookingData: any) => {
    const response = await fetchWithAuth("/booking", {
      method: "POST",
      body: JSON.stringify(bookingData),
    })

    const data = await response.json()
    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data,
    }
  },

  // Get PNR status
  getPNRStatus: async (pnrNumber: string) => {
    const response = await fetchWithAuth(`/tickets/status?pnrNumber=${pnrNumber}`)
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data,
    }
  },

  // Cancel ticket
  cancelTicket: async (pnr: string, passengers?: string[]) => {
    const response = await fetchWithAuth(`/bookings/${pnr}/cancel`, {
      method: "POST",
      body: JSON.stringify({ passengers }),
    })
    return response.json()
  },

  // Get user bookings
  getUserBookings: async () => {
    const response = await fetchWithAuth("/bookings/user")
    return response.json()
  },

  getUserTickets: async () => {
    const response = await fetchWithAuth("/tickets")
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data, // Array of PNR numbers
    }
  },

  getTicketDetails: async (pnrNumber: string) => {
    const response = await fetchWithAuth(`/tickets/download?pnrNumber=${pnrNumber}`)
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data,
    }
  },

  // Get passengers for a booking
  getPassengers: async (pnrNumber: string) => {
    const response = await fetchWithAuth(`/tickets/passengers?pnrNumber=${pnrNumber}`)
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data,
    }
  },

  // Cancel passengers
  cancelPassengers: async (pnr: string, passengerDetails: Array<{ bookingPassengerID: string }>) => {
    const response = await fetchWithAuth("/tickets/cancel", {
      method: "DELETE",
      body: JSON.stringify({
        pnr: pnr,
        passengerDetails: passengerDetails,
      }),
    })
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message || "Train Cancelled",
      data: data,
    }
  },
}

// Train API calls
export const trainAPI = {
  // Get all trains
  getAllTrains: async () => {
    const response = await fetchWithAuth("/trains")
    return response.json()
  },

  getExistingTrains: async () => {
    const response = await fetchWithAuth("/trains")
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data || [],
    }
  },

  // Add train (admin/staff only)
  addTrain: async (trainData: any) => {
    const response = await fetchWithAuth("/trains", {
      method: "POST",
      body: JSON.stringify(trainData),
    })

    const data = await response.json()
    return {
      success: response.ok,
      status: response.status,
      message: data.message,
    }
  },

  // Update train
  updateTrain: async (trainId: string, trainData: any) => {
    const response = await fetchWithAuth(`/trains/${trainId}`, {
      method: "PUT",
      body: JSON.stringify(trainData),
    })
    return response.json()
  },

  // Delete train
  deleteTrain: async (trainId: string) => {
    const response = await fetchWithAuth(`/trains/${trainId}`, {
      method: "DELETE",
    })
    return response.json()
  },

  // Cancel train
  cancelTrain: async (trainId: string, date: string, reason: string) => {
    const response = await fetchWithAuth(
      `/trains/cancel?trainId=${trainId}&date=${date}&reason=${encodeURIComponent(reason)}`,
      {
        method: "DELETE",
      },
    )
    const data = await response.json()

    return {
      success: response.ok,
      status: response.status,
      message: data.message || "Train Cancelled",
      data: data,
    }
  },

  getStations: async () => {
    const response = await fetchWithAuth("/stations")
    return response.json()
  },
}

// User API calls
export const userAPI = {
  // Get user profile
  getProfile: async () => {
    const response = await fetchWithAuth("/profile")
    const data = await response.json()
    return {
      success: response.ok,
      status: response.status,
      message: data.message,
      data: data.data,
    }
  },

  // Update user profile
  updateProfile: async (userData: any) => {
    const response = await fetchWithAuth("/profile", {
      method: "PUT",
      body: JSON.stringify(userData),
    })
    return response.json()
  },
}

export default {
  auth: authAPI,
  booking: bookingAPI,
  train: trainAPI,
  user: userAPI,
}
