// API Base URL
export const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api"

// Authentication Endpoints
export const AUTH_ENDPOINTS = {
  REGISTER_PASSENGER: `${API_BASE_URL}/auth/register/passenger`,
  REGISTER_AGENT: `${API_BASE_URL}/auth/register/agent`,
  LOGIN: `${API_BASE_URL}/auth/login`,
  LOGOUT: `${API_BASE_URL}/auth/logout`,
  CHANGE_PASSWORD: `${API_BASE_URL}/auth/change-password`,
  FORGOT_PASSWORD: `${API_BASE_URL}/auth/forgot-password`,
  RESET_PASSWORD: `${API_BASE_URL}/auth/reset-password`,
}

// Passenger Endpoints
export const PASSENGER_ENDPOINTS = {
  GET_PROFILE: `${API_BASE_URL}/passenger/profile`,
  UPDATE_PROFILE: `${API_BASE_URL}/passenger/profile`,
  GET_NOTIFICATIONS: `${API_BASE_URL}/passenger/notifications`,
  MARK_NOTIFICATION_READ: (notificationId: string) => `${API_BASE_URL}/passenger/notifications/${notificationId}/read`,
  GET_DASHBOARD_STATS: `${API_BASE_URL}/passenger/dashboard/stats`,
}

// Agent Endpoints
export const AGENT_ENDPOINTS = {
  GET_PROFILE: `${API_BASE_URL}/agent/profile`,
  UPDATE_PROFILE: `${API_BASE_URL}/agent/profile`,
  GET_NOTIFICATIONS: `${API_BASE_URL}/agent/notifications`,
  GET_DASHBOARD_STATS: `${API_BASE_URL}/agent/dashboard/stats`,
}

// Train Endpoints
export const TRAIN_ENDPOINTS = {
  SEARCH: `${API_BASE_URL}/trains/search`,
  GET_ALL: `${API_BASE_URL}/trains`,
  GET_BY_ID: (trainId: string) => `${API_BASE_URL}/trains/${trainId}`,
  ADD: `${API_BASE_URL}/trains`,
  UPDATE: (trainId: string) => `${API_BASE_URL}/trains/${trainId}`,
  UPDATE_SCHEDULE: (trainId: string) => `${API_BASE_URL}/trains/${trainId}/schedule`,
  UPDATE_FARE: (trainId: string) => `${API_BASE_URL}/trains/${trainId}/fare`,
  DELETE: (trainId: string) => `${API_BASE_URL}/trains/${trainId}`,
  CANCEL: `${API_BASE_URL}/trains/cancel`,
  GET_SCHEDULE: (trainId: string) => `${API_BASE_URL}/trains/${trainId}/schedule`,
  GET_SEAT_AVAILABILITY: `${API_BASE_URL}/trains/seat-availability`,
  GET_CLASSES: (trainId: string) => `${API_BASE_URL}/trains/${trainId}/classes`,
}

// Booking Endpoints
export const BOOKING_ENDPOINTS = {
  CREATE: `${API_BASE_URL}/bookings`,
  GET_BY_PNR: (pnr: string) => `${API_BASE_URL}/bookings/pnr/${pnr}`,
  GET_MY_BOOKINGS: `${API_BASE_URL}/bookings/my-bookings`,
  GET_UPCOMING: `${API_BASE_URL}/bookings/upcoming`,
  GET_HISTORY: `${API_BASE_URL}/bookings/history`,
  CHECK_AVAILABILITY: `${API_BASE_URL}/bookings/check-availability`,
  CANCEL_FULL: (pnr: string) => `${API_BASE_URL}/bookings/${pnr}/cancel`,
  CANCEL_PARTIAL: (pnr: string) => `${API_BASE_URL}/bookings/${pnr}/cancel-partial`,
  DOWNLOAD_TICKET: (pnr: string) => `${API_BASE_URL}/bookings/${pnr}/ticket`,
  DOWNLOAD_CANCELLATION_RECEIPT: (pnr: string) => `${API_BASE_URL}/bookings/${pnr}/cancellation-receipt`,
}

// PNR Endpoints
export const PNR_ENDPOINTS = {
  CHECK_STATUS: (pnr: string) => `${API_BASE_URL}/pnr/${pnr}/status`,
}

// Payment Endpoints
export const PAYMENT_ENDPOINTS = {
  INITIATE: `${API_BASE_URL}/payments/initiate`,
  VERIFY: `${API_BASE_URL}/payments/verify`,
  GET_STATUS: (paymentId: string) => `${API_BASE_URL}/payments/${paymentId}/status`,
}

// Refund Endpoints
export const REFUND_ENDPOINTS = {
  PROCESS: `${API_BASE_URL}/refunds/process`,
  GET_STATUS: (refundId: string) => `${API_BASE_URL}/refunds/${refundId}/status`,
  GET_BY_PNR: (pnr: string) => `${API_BASE_URL}/refunds/pnr/${pnr}`,
}

// Transaction Endpoints
export const TRANSACTION_ENDPOINTS = {
  GET_HISTORY: `${API_BASE_URL}/transactions/history`,
  GET_BY_DATE_RANGE: `${API_BASE_URL}/transactions/filter`,
  GET_BY_STATUS: (status: string) => `${API_BASE_URL}/transactions/status/${status}`,
}

// Chart/Reservation Endpoints
export const CHART_ENDPOINTS = {
  GET_BY_TRAIN_AND_DATE: `${API_BASE_URL}/charts`,
  GET_PASSENGER_LIST: `${API_BASE_URL}/charts/passenger-list`,
  PREPARE_CHART: `${API_BASE_URL}/charts/prepare`,
  FINALIZE_CHART: `${API_BASE_URL}/charts/finalize`,
}

// Ticket Checking Staff (TTE) Endpoints
export const TTE_ENDPOINTS = {
  GET_PROFILE: `${API_BASE_URL}/tte/profile`,
  GET_DASHBOARD_STATS: `${API_BASE_URL}/tte/dashboard/stats`,
  GET_NOTIFICATIONS: `${API_BASE_URL}/tte/notifications`,
  VERIFY_TICKET: `${API_BASE_URL}/tte/verify-ticket`,
  MARK_PASSENGER_PRESENT: `${API_BASE_URL}/tte/mark-present`,
  MARK_PASSENGER_ABSENT: `${API_BASE_URL}/tte/mark-absent`,
  CANCEL_FOR_ABSENCE: `${API_BASE_URL}/tte/cancel-for-absence`,
  CANCEL_FOR_VIOLATION: `${API_BASE_URL}/tte/cancel-for-violation`,
  REPORT_VIOLATION: `${API_BASE_URL}/tte/report-violation`,
  GET_RECENT_CANCELLATIONS: `${API_BASE_URL}/tte/recent-cancellations`,
}

// Railway Staff Endpoints
export const RAILWAY_STAFF_ENDPOINTS = {
  GET_PROFILE: `${API_BASE_URL}/railway-staff/profile`,
  GET_DASHBOARD_STATS: `${API_BASE_URL}/railway-staff/dashboard/stats`,
  GET_NOTIFICATIONS: `${API_BASE_URL}/railway-staff/notifications`,
  SEND_NOTIFICATION: `${API_BASE_URL}/railway-staff/notifications/send`,
  GET_TRAIN_UPDATES: `${API_BASE_URL}/railway-staff/train-updates`,
}

// Admin Endpoints
export const ADMIN_ENDPOINTS = {
  GET_PROFILE: `${API_BASE_URL}/admin/profile`,
  GET_DASHBOARD_STATS: `${API_BASE_URL}/admin/dashboard/stats`,
  GET_NOTIFICATIONS: `${API_BASE_URL}/admin/notifications`,
  SEND_NOTIFICATION: `${API_BASE_URL}/admin/notifications/send`,
  GET_TRAIN_UPDATES: `${API_BASE_URL}/admin/train-updates`,
  GET_ANALYTICS: `${API_BASE_URL}/admin/analytics`,
  GENERATE_REPORT: `${API_BASE_URL}/admin/reports/generate`,
}

// Analytics Endpoints
export const ANALYTICS_ENDPOINTS = {
  GET_BOOKINGS_VS_CANCELLATIONS: `${API_BASE_URL}/analytics/bookings-vs-cancellations`,
  GET_REVENUE_OVER_TIME: `${API_BASE_URL}/analytics/revenue-over-time`,
  GET_OCCUPANCY_RATE: `${API_BASE_URL}/analytics/occupancy-rate`,
  GET_SUMMARY: `${API_BASE_URL}/analytics/summary`,
}

// Notification Endpoints
export const NOTIFICATION_ENDPOINTS = {
  SEND_EMAIL: `${API_BASE_URL}/notifications/email`,
  SEND_SMS: `${API_BASE_URL}/notifications/sms`,
  GET_ALL: `${API_BASE_URL}/notifications`,
  GET_SENT_NOTIFICATIONS: `${API_BASE_URL}/notifications/sent`,
}

// File Upload Endpoints
export const UPLOAD_ENDPOINTS = {
  UPLOAD_VIOLATION_PROOF: `${API_BASE_URL}/uploads/violation-proof`,
  UPLOAD_ID_PROOF: `${API_BASE_URL}/uploads/id-proof`,
}
