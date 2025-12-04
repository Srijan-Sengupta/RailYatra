export type UserRole = "passenger" | "agent" | "railway_staff" | "ticket_checking_staff" | "admin"

export interface User {
  userId: string
  name: string
  email: string
  phone: string
  role: UserRole
}

export interface PassengerRegistration {
  name: string
  age: number
  gender: "Male" | "Female" | "Other"
  email: string
  phone: string
  password: string
}

export interface AgentRegistration {
  licenseId: string
  agencyName: string
  email: string
  phone: string
  password: string
  idProof: File | null
}

export interface Train {
  trainId: string
  trainName: string
  source: string
  destination: string
  departureTime: string
  arrivalTime: string
  runningDays: string[]
  classList: string[]
  fareDetails: { [key: string]: number }
  stationList: string[]
}

export interface PNRStatus {
  pnrNumber: string
  trainNumber: string
  journeyDate: string
  passengerNames: string[]
  coachId: string
  seatNumbers: string[]
  classType: string
  status: string[]
}

export interface BookingInfo {
  trainId: string
  journeyDate: string
  sourceStation: string
  destinationStation: string
  boardingStation: string
  classCode: string
  passengerDetails: PassengerDetail[]
  berthPreference: string
}

export interface PassengerDetail {
  name: string
  age: number
  gender: "Male" | "Female" | "Other"
  idType: string
  idNumber: string
  berthPreference: string
}

export interface Transaction {
  transactionId: string
  userId: string
  amount: number
  date: string
  remarks: string
  type: "booking" | "cancellation" | "refund"
  pnr?: string
}

export interface AnalyticsData {
  totalBookings: number
  totalCancellations: number
  totalRevenue: number
  occupancyRate: number
  revenueByMonth: { month: string; revenue: number }[]
  bookingsByTrain: { trainName: string; bookings: number }[]
}
