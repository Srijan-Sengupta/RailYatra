"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/layout/DashboardLayout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Ticket,
  Search,
  History,
  CalendarDays,
  Train,
  User,
  Lock,
  Bell,
  Download,
  Eye,
  Clock,
  TrendingUp,
  X,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel, // Added
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog, // Added
  DialogContent, // Added
  DialogHeader, // Added
  DialogTitle, // Added
  DialogDescription, // Added
} from "@/components/ui/dialog"
// import { useRouter } from "next/router" // Removed as it's replaced by next/navigation
import { bookingAPI } from "@/lib/api" // Assuming these are your API functions
import { STATIONS } from "@/lib/stations"
import { getUser } from "@/lib/auth" // Assuming this is how you get user info

const convertWeekMaskToBinary = (weekMaskInt: number): string => {
  return weekMaskInt.toString(2).padStart(7, "0") // Convert to binary and pad to 7 digits
}

export default function PassengerDashboard() {
  const formatClassName = (className: string) => {
    return className.replace(/_/g, " ")
  }

  const router = useRouter()
  const { toast } = useToast()

  const [stations, setStations] = useState<{ station_name: string; station_code: string }[]>([])
  const [fromStation, setFromStation] = useState<{ name: string; code: string } | null>(null)
  const [toStation, setToStation] = useState<{ name: string; code: string } | null>(null)
  // Renamed fromSearch to fromStationSearch
  const [fromStationSearch, setFromStationSearch] = useState("")
  // Renamed toSearch to toStationSearch
  const [toStationSearch, setToStationSearch] = useState("")
  const [journeyDate, setJourneyDate] = useState("")
  const [showFromDropdown, setShowFromDropdown] = useState(false)
  const [showToDropdown, setShowToDropdown] = useState(false)
  // Renamed fromTouched to fromStationSelected, and toTouched to toStationSelected
  const [fromStationSelected, setFromStationSelected] = useState(false)
  const [toStationSelected, setToStationSelected] = useState(false)

  const [activeSection, setActiveSection] = useState("overview")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedTrain, setSelectedTrain] = useState<any>(null)
  const [classAvailability, setClassAvailability] = useState<
    Record<string, { status: string; fare: number; loading: boolean }>
  >({})

  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const [selectedSchedule, setSelectedSchedule] = useState<any>(null)
  const [numPassengers, setNumPassengers] = useState<number | string>(1) // Changed to number | string for input handling
  const [passengers, setPassengers] = useState<any[]>([])

  const [bookingStep, setBookingStep] = useState<"search" | "passengerCount" | "passengerDetails" | "review">("search")
  const [passengerDetailsData, setPassengerDetailsData] = useState<any[]>([])
  const [selectedClass, setSelectedClass] = useState<{ trainId: string; classId: string } | null>(null)

  const [showBookingResultModal, setShowBookingResultModal] = useState(false)
  const [bookingResult, setBookingResult] = useState<{
    success: boolean
    message: string
    pnr?: string
  } | null>(null)

  const [pnrNumber, setPnrNumber] = useState("")
  const [pnrStatus, setPnrStatus] = useState<any>(null)
  const [loadingPnr, setLoadingPnr] = useState(false)

  const [myBookings, setMyBookings] = useState<any[]>([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  const [viewTicketData, setViewTicketData] = useState<any>(null)
  const [showTicketModal, setShowTicketModal] = useState(false)

  // CHANGE: Add state variables for cancel passengers feature
  const [showCancelPassengersModal, setShowCancelPassengersModal] = useState(false)
  const [selectedPNRForCancellation, setSelectedPNRForCancellation] = useState<string | null>(null)
  const [passengersForCancellation, setPassengersForCancellation] = useState<Array<any>>([])
  const [selectedPassengersForCancellation, setSelectedPassengersForCancellation] = useState<Set<string>>(new Set())
  const [showConfirmCancellationDialog, setShowConfirmCancellationDialog] = useState(false)
  const [cancellationResultDialog, setCancellationResultDialog] = useState<{
    show: boolean
    success: boolean
    message: string
  }>({ show: false, success: false, message: "" })
  const [loadingCancelPassengers, setLoadingCancelPassengers] = useState(false)

  const calculateArrivalDate = (journeyDate: string, dayDifference: number): string => {
    if (!journeyDate) return "--"
    const date = new Date(journeyDate)
    if (isNaN(date.getTime())) return "--"
    date.setDate(date.getDate() + dayDifference)
    return date.toISOString().split("T")[0]
  }

  useEffect(() => {
    let timeout: NodeJS.Timeout

    const resetTimer = () => {
      clearTimeout(timeout)
      timeout = setTimeout(
        () => {
          toast({
            title: "Session Expired",
            description: "Session expired due to inactivity. You will be logged out.",
            variant: "destructive",
          })
          setTimeout(() => {
            window.location.href = "/"
          }, 2000)
        },
        30 * 60 * 1000,
      )
    }

    const events = ["mousedown", "keydown", "scroll", "touchstart"]
    events.forEach((event) => window.addEventListener(event, resetTimer))

    resetTimer()

    return () => {
      clearTimeout(timeout)
      events.forEach((event) => window.removeEventListener(event, resetTimer))
    }
  }, [])

  useEffect(() => {
    const handleNavigation = (e: CustomEvent) => {
      setActiveSection(e.detail.section)
    }
    window.addEventListener("dashboard-navigate" as any, handleNavigation)
    return () => window.removeEventListener("dashboard-navigate" as any, handleNavigation)
  }, [])

  useEffect(() => {
    setStations(STATIONS)
  }, [])

  
  const USE_DUMMY_DATA = false

  const USE_DUMMY_BOOKINGS = false

  const USE_DUMMY_TICKETS = false

  // CHANGE: Add dummy data for cancel passengers feature
  const USE_DUMMY_CANCEL_PASSENGERS = false
  
  const handleFromStationInput = (value: string) => {
    setFromStationSearch(value)
    setFromStationSelected(false)
    setShowFromDropdown(value.length > 0)
  }

  const handleToStationInput = (value: string) => {
    setToStationSearch(value)
    setToStationSelected(false)
    setShowToDropdown(value.length > 0)
  }

  const selectFromStation = (station: { station_name: string; station_code: string }) => {
    setFromStation({ code: station.station_code, name: station.station_name })
    // Renamed fromSearch to fromStationSearch
    setFromStationSearch(`${station.station_name} (${station.station_code})`)
    setShowFromDropdown(false)
    setFromStationSelected(true)
  }

  const selectToStation = (station: { station_name: string; station_code: string }) => {
    setToStation({ code: station.station_code, name: station.station_name })
    // Renamed toSearch to toStationSearch
    setToStationSearch(`${station.station_name} (${station.station_code})`)
    setShowToDropdown(false)
    setToStationSelected(true)
  }

  const handleFromStationBlur = () => {
    setTimeout(() => {
      if (!fromStationSelected) {
        setFromStationSearch("")
        setFromStation(null)
      }
      setShowFromDropdown(false)
    }, 200)
  }

  const handleToStationBlur = () => {
    setTimeout(() => {
      if (!toStationSelected) {
        setToStationSearch("")
        setToStation(null)
      }
      setShowToDropdown(false)
    }, 200)
  }

  const filteredFromStations = fromStationSearch.trim()
    ? stations.filter((s) => {
        const searchLower = fromStationSearch.toLowerCase()
        const fullFormat = `${s.station_name} (${s.station_code})`.toLowerCase()
        const notDestination = !toStation || s.stationCode !== toStation.code
        return (
          notDestination &&
          (s.station_code.toLowerCase().includes(searchLower) ||
            s.station_name.toLowerCase().includes(searchLower) ||
            fullFormat.includes(searchLower))
        )
      })
    : []

  const filteredToStations = toStationSearch.trim()
    ? stations.filter((s) => {
        const searchLower = toStationSearch.toLowerCase()
        const fullFormat = `${s.station_name} (${s.station_code})`.toLowerCase()
        const notSource = !fromStation || s.station_code !== fromStation.code
        return (
          notSource &&
          (s.station_code.toLowerCase().includes(searchLower) ||
            s.station_name.toLowerCase().includes(searchLower) ||
            fullFormat.includes(searchLower))
        )
      })
    : []

  const isSearchEnabled =
    fromStation &&
    toStation &&
    journeyDate &&
    fromStation.code !== toStation.code &&
    fromStationSearch === `${fromStation.name} (${fromStation.code})` &&
    toStationSearch === `${toStation.name} (${toStation.code})`

  const handleSearchTrains = async () => {
    if (!isSearchEnabled) return

    setClassAvailability({})

    try {
      if (USE_DUMMY_DATA) {
        setTimeout(() => {
          setSearchResults(dummyTrainData)
        }, 500)
      } else {
        const response = await bookingAPI.searchTrains(fromStation!.code, toStation!.code, journeyDate)

        if (!response.success) {
          throw new Error(response.message || "Search failed")
        }

        setSearchResults(response.data) // Use response.data which contains trains array
      }
    } catch (error) {
      toast({
        title: "Search Failed",
        description: error instanceof Error ? error.message : "Unable to search trains. Please try again.",
        variant: "destructive",
      })
    }
  }

  const getRunningDays = (weekMask: string | number) => {
    const binaryWeekMask = typeof weekMask === "number" ? convertWeekMaskToBinary(weekMask) : weekMask
    const days = ["M", "T", "W", "T", "F", "S", "S"]
    return days.map((day, idx) => ({
      day,
      runs: binaryWeekMask[idx] === "1",
    }))
  }

  const handleShowSchedule = (train: any) => {
    setSelectedSchedule(train)
    setShowScheduleModal(true)
  }

  const handleGetAvailability = async (trainId: string, className: string) => {
    if (!fromStation || !toStation || !journeyDate) {
      toast({
        title: "Missing Information",
        description: "Please ensure all search fields are filled.",
        variant: "destructive",
      })
      return
    }

    const key = `${trainId}-${className}`

    // Set loading state
    setClassAvailability((prev) => ({
      ...prev,
      [key]: { status: "", fare: 0, loading: true },
    }))

    try {
      if (USE_DUMMY_DATA) {
        await new Promise((resolve) => setTimeout(resolve, 800))

        const status = dummyStatusData[key] || "Available-50"
        const fare = dummyFareData[key] || 1000.0

        setClassAvailability((prev) => ({
          ...prev,
          [key]: { status, fare, loading: false },
        }))
      } else {
        const [statusResponse, fareResponse] = await Promise.all([
          bookingAPI.getClassStatus(trainId, className, journeyDate),
          bookingAPI.getClassFare(trainId, fromStation.code, toStation.code, className, journeyDate),
        ])

        if (statusResponse.success && fareResponse.success) {
          setClassAvailability((prev) => ({
            ...prev,
            [key]: {
              status: statusResponse.data, // status is in data field
              fare: fareResponse.data, // fare is in data field
              loading: false,
            },
          }))
        } else {
          throw new Error(statusResponse.message || fareResponse.message || "Failed to fetch availability")
        }
      }
    } catch (error) {
      console.error(" Error fetching class availability:", error)
      setClassAvailability((prev) => ({
        ...prev,
        [key]: { status: "Error", fare: 0, loading: false },
      }))
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to fetch class availability. Please try again.",
        variant: "destructive",
      })
    }
  }

  const handleClassSelect = (trainId: string, className: string, status: string) => {
    setSelectedClass({ trainId, classId: className })
  }

  const handleBookNow = (train: any) => {
    if (!selectedClass || selectedClass.trainId !== train.trainId) {
      toast({
        title: "No Class Selected",
        description: "Please select a class before booking.",
        variant: "destructive",
      })
      return
    }
    const selectedClassData = train.classes.find((cls: any) => cls.className === selectedClass.classId)
    const key = `${train.trainId}-${selectedClassData.className}`
    const availabilityData = classAvailability[key]

    setSelectedTrain({
      ...train,
      selectedClass: {
        ...selectedClassData,
        fare: availabilityData?.fare || 0,
      },
    })
    setBookingStep("passengerCount")
  }

  const handlePassengerCountContinue = () => {
    // Changed validation: allow empty input during typing, validate final value before proceeding
    const parsedNumPassengers = typeof numPassengers === "string" ? Number.parseInt(numPassengers, 10) : numPassengers
    if (isNaN(parsedNumPassengers) || parsedNumPassengers < 1 || parsedNumPassengers > 6) {
      toast({
        title: "Invalid Passenger Count",
        description: "Please enter a valid number between 1 and 6 passengers.",
        variant: "destructive",
      })
      return
    }
    setPassengerDetailsData(
      Array(parsedNumPassengers)
        .fill(null)
        .map(() => ({
          name: "",
          age: "",
          gender: "",
          idType: "",
        })),
    )
    setBookingStep("passengerDetails")
  }

  const handlePassengerDetailChange = (index: number, field: string, value: string) => {
    const updatedPassengers = [...passengerDetailsData]
    updatedPassengers[index] = { ...updatedPassengers[index], [field]: value }
    setPassengerDetailsData(updatedPassengers)
  }

  const handleProceedToReview = () => {
    // Validate all passenger details are filled
    for (let i = 0; i < passengerDetailsData.length; i++) {
      const passenger = passengerDetailsData[i]
      if (!passenger.name || !passenger.age || !passenger.gender || !passenger.idType) {
        toast({
          title: "Incomplete Details",
          description: `Please fill all details for Passenger ${i + 1}`,
          variant: "destructive",
        })
        return
      }
    }
    setBookingStep("review")
  }

  const handleProceedToPayment = async () => {
    try {
      const user = getUser()

      // date = journeyDate - (sourceStationDay - 1)
      const sourceStation = selectedTrain.stations.find((station: any) => station.stationCode === fromStation?.code)
      const sourceStationDay = sourceStation?.day || 1
      const journeyDateObj = new Date(journeyDate)
      journeyDateObj.setDate(journeyDateObj.getDate() - (sourceStationDay - 1))
      const adjustedDate = journeyDateObj.toISOString().split("T")[0]

      const bookingData = {
        username: user?.email || user?.username || "",
        sourceCode: fromStation?.code,
        destCode: toStation?.code,
        date: adjustedDate, // Use adjusted date instead of journeyDate
        trainId: selectedTrain.trainId,
        trainName: selectedTrain.trainName,
        classCode: selectedClass.classId, // Use selectedClass.classId
        passengerCount: numPassengers,
        passengers: passengerDetailsData,
      }

      const response = await bookingAPI.bookTicket(bookingData)

      if (response.success) {
        // Show success modal with PNR
        setBookingResult({
          success: true,
          message: response.data.message || "Booking Successful",
          pnr: response.data.pnr,
        })
        setShowBookingResultModal(true)
      } else {
        // Show error modal
        setBookingResult({
          success: false,
          message: response.message || "Booking Failed. Please try again later.",
        })
        setShowBookingResultModal(true)
      }
    } catch (error) {
      // Show error modal
      setBookingResult({
        success: false,
        message: "Booking Failed. Please try again later.",
      })
      setShowBookingResultModal(true)
    }
  }

  const handleBookingResultOk = () => {
    setShowBookingResultModal(false)
    setBookingResult(null)
    handleResetBooking()
  }

  const handleResetBooking = () => {
    setFromStation(null)
    setToStation(null)
    setJourneyDate("")
    setFromStationSearch("")
    setToStationSearch("")
    setSearchResults([])
    setSelectedTrain(null)
    setSelectedClass(null)
    setNumPassengers(1) // Reset to default
    setPassengerDetailsData([])
    setBookingStep("search")
  }

  const getStationName = (stationCode: string): string => {
    const station = STATIONS.find((s) => s.station_code === stationCode)
    return station ? station.station_name : stationCode
  }

  const handleCheckPNRStatus = async () => {
    if (pnrNumber.length !== 10 || !/^\d{10}$/.test(pnrNumber)) {
      toast({
        title: "Invalid PNR",
        description: "Please enter a valid 10-digit PNR number.",
        variant: "destructive",
      })
      return
    }

    setLoadingPnr(true)
    setPnrStatus(null)

    try {
      if (USE_DUMMY_DATA) {
        await new Promise((resolve) => setTimeout(resolve, 800))
        const dummyData = dummyPnrData[pnrNumber]
        if (dummyData) {
          setPnrStatus(dummyData)
        } else {
          throw new Error("PNR not found")
        }
      } else {
        const response = await bookingAPI.getPNRStatus(pnrNumber)

        if (response.success) {
          setPnrStatus(response.data)
        } else {
          throw new Error(response.message || "PNR not found")
        }
      }
    } catch (error) {
      toast({
        title: "PNR Not Found",
        description: error instanceof Error ? error.message : "PNR number does not exist. Please check and try again.",
        variant: "destructive",
      })
    } finally {
      setLoadingPnr(false)
    }
  }

  const getBookingStatus = (booking: any): { status: string; color: string } => {
    const today = new Date()
    const boardingDateObj = new Date(booking.boardingDate)
    boardingDateObj.setHours(0, 0, 0, 0)
    today.setHours(0, 0, 0, 0)

    if (boardingDateObj < today) {
      return { status: "Expired", color: "text-gray-500 bg-gray-100" }
    }

    if (!booking.passengerDetails || booking.passengerDetails.length === 0) {
      return { status: "Booked", color: "text-green-600 bg-green-100" }
    }

    const cancelledCount = booking.passengerDetails.filter((p: any) => p.status === "CANCELLED").length
    const totalPassengers = booking.passengerDetails.length

    if (cancelledCount === totalPassengers) {
      return { status: "Cancelled", color: "text-red-600 bg-red-100" }
    } else if (cancelledCount > 0) {
      return { status: "Partially Cancelled", color: "text-orange-600 bg-orange-100" }
    }

    return { status: "Booked", color: "text-green-600 bg-green-100" }
  }

  const convertUTCToIST = (utcDate: string, utcTime?: string): { date: string; time: string } => {
    let dateTime: Date
    if (utcTime) {
      // If time is provided, assume date and time are UTC and combine them
      dateTime = new Date(`${utcDate}T${utcTime}Z`)
    } else {
      // If only date is provided, assume it's UTC date
      dateTime = new Date(utcDate)
    }

    // Add 5 hours and 30 minutes for IST
    const istTime = new Date(dateTime.getTime() + 5.5 * 60 * 60 * 1000)

    const date = istTime.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })

    const time = istTime.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    })

    return { date, time }
  }

  const fetchMyBookings = async () => {
    if (USE_DUMMY_BOOKINGS) {
      // Use dummy data for testing
      setTimeout(() => {
        setMyBookings(
          dummyMyBookingsData.sort((a, b) => new Date(a.boardingDate).getTime() - new Date(b.boardingDate).getTime()),
        )
        setLoadingBookings(false)
      }, 800)
      return
    }

    setLoadingBookings(true)
    try {
      // Fetch PNR list
      const ticketsResponse = await bookingAPI.getUserTickets()

      if (!ticketsResponse.success || !ticketsResponse.data) {
        toast({
          title: "Error",
          description: "Failed to fetch your bookings",
          variant: "destructive",
        })
        setLoadingBookings(false)
        return
      }

      const pnrList = ticketsResponse.data as number[]

      // Fetch details for each PNR
      const bookingsPromises = pnrList.map(async (pnr) => {
        try {
          const pnrResponse = await bookingAPI.getPNRStatus(pnr.toString())
          if (pnrResponse.success && pnrResponse.data) {
            const data = pnrResponse.data

            return {
              pnr: data.pnr,
              boardingDate: data.boardingDate,
              trainId: data.train.trainId,
              trainName: data.train.trainName,
              fromStationCode: data.from.stationCode,
              fromStationName: data.from.stationName,
              toStationCode: data.to.stationCode,
              toStationName: data.to.stationName,
              totalFare: data.fareAmount,
              passengerDetails: data.passengerDetails || [],
            }
          }
          return null
        } catch (error) {
          console.error(`Error fetching PNR ${pnr}:`, error)
          return null
        }
      })

      const bookingsData = await Promise.all(bookingsPromises)
      const validBookings = bookingsData.filter(Boolean)

      // Sort by boarding date (earliest first)
      validBookings.sort((a: any, b: any) => new Date(a.boardingDate).getTime() - new Date(b.boardingDate).getTime())

      setMyBookings(validBookings)
    } catch (error) {
      console.error("Error fetching bookings:", error)
      toast({
        title: "Error",
        description: "Failed to load your bookings",
        variant: "destructive",
      })
    } finally {
      setLoadingBookings(false)
    }
  }

  useEffect(() => {
    if (activeSection === "history") {
      setLoadingBookings(true)
      fetchMyBookings()
    }
  }, [activeSection])

  const handleViewTicket = async (pnrNumber: number) => {
    try {
      // Check if dummy data is enabled and use it
      if (USE_DUMMY_TICKETS && DUMMY_TICKET_DATA[pnrNumber.toString() as keyof typeof DUMMY_TICKET_DATA]) {
        setViewTicketData(DUMMY_TICKET_DATA[pnrNumber.toString() as keyof typeof DUMMY_TICKET_DATA])
        setShowTicketModal(true)
        return
      }

      const result = await bookingAPI.getTicketDetails(pnrNumber.toString())
      if (result.success && result.data) {
        setViewTicketData(result.data)
        setShowTicketModal(true)
      } else {
        toast({
          title: "Error",
          description: result.message || "Failed to fetch ticket details",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Error fetching ticket:", error)
      toast({
        title: "Error",
        description: "Failed to load ticket details",
        variant: "destructive",
      })
    }
  }

  const handleDownloadTicket = async (pnrNumber: number) => {
    try {
      // Fetch ticket data
      let ticketData
      if (USE_DUMMY_TICKETS && DUMMY_TICKET_DATA[pnrNumber.toString() as keyof typeof DUMMY_TICKET_DATA]) {
        ticketData = DUMMY_TICKET_DATA[pnrNumber.toString() as keyof typeof DUMMY_TICKET_DATA]
      } else {
        const result = await bookingAPI.getTicketDetails(pnrNumber.toString())
        if (!result.success || !result.data) {
          toast({
            title: "Error",
            description: result.message || "Failed to fetch ticket details",
            variant: "destructive",
          })
          return
        }
        ticketData = result.data
      }

      // Generate PDF using browser print
      const printWindow = window.open("", "_blank")
      if (!printWindow) {
        toast({
          title: "Error",
          description: "Please allow popups to download ticket",
          variant: "destructive",
        })
        return
      }

      // Calculate arrival date
      const boardingDate = new Date(ticketData.boardingDate)
      const arrivalDate = new Date(boardingDate)
      arrivalDate.setDate(arrivalDate.getDate() + (ticketData.to.day - ticketData.from.day))

      const distance = ticketData.to.distanceFromSource - ticketData.from.distanceFromSource

      const ticketHTML = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>RailYatra E-Ticket - ${ticketData.pnr}</title>
          <style>
            * { margin: 0; padding: 0; box-sizing: border-box; }
            body { 
              font-family: Arial, sans-serif; 
              padding: 20px; 
              background: #f5f5f5;
            }
            .ticket-container {
              max-width: 800px;
              margin: 20px auto;
              background: white;
              padding: 30px;
              border-radius: 8px;
              box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
            }
            
            @page {
              size: A4;
              margin: 10mm;
            }
            @media print {
              body { 
                background: white;
                margin: 0;
                padding: 0;
              }
              .ticket-container { 
                box-shadow: none;
                border: 3px solid #b2a992;
                background: #edcda2;
                page-break-after: avoid;
                max-width: 100%;
                margin: 0;
              }
            }
            
            .fare-amount {
              color: #0f1620;
              font-size: 20px;
              font-weight: bold;
            }
            
            .arrow {
              width: 60px;
              height: 40px;
              position: relative;
              display: inline-block;
            }

            .header {
              text-align: center;
              border-bottom: 2px solid #de6a40;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .logo-section {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 10px;
              margin-bottom: 10px;
            }
            .logo {
              width: 40px;
              height: 40px;
              background: linear-gradient(to right, #de6a40, #85443e);
              border-radius: 50%;
              display: flex;
              align-items: center;
              justify-content: center;
              color: white;
              font-weight: bold;
              font-size: 20px;
            }
            h1 { 
              color: #de6a40; 
              font-size: 28px;
              margin: 0;
            }
            .journey-section {
              display: flex;
              justify-content: space-between;
              align-items: center;
              padding: 20px 0;
              border-bottom: 1px solid #e5e7eb;
              margin-bottom: 20px;
            }
            .station-box {
              flex: 1;
              text-align: center;
            }
            .station-name {
              font-size: 18px;
              font-weight: bold;
              color: #0f1620;
              margin-bottom: 5px;
            }
            .station-code {
              color: #778481;
              font-size: 14px;
              margin-bottom: 10px;
            }
            .time-info {
              color: #0f1620;
              font-size: 16px;
              font-weight: 600;
            }
            .date-info {
              color: #778481;
              font-size: 14px;
              margin-top: 5px;
            }
            .arrow-section {
              flex: 0.5;
              display: flex;
              justify-content: center;
              align-items: center;
            }
            .arrow {
              width: 80px;
              height: 40px;
              background: linear-gradient(to right, #de6a40, #85443e);
              clip-path: polygon(0 0, 75% 0, 100% 50%, 75% 100%, 0 100%);
              position: relative;
            }
            .info-grid {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 15px;
              padding: 20px 0;
              border-bottom: 1px solid #e5e7eb;
              margin-bottom: 20px;
            }
            .info-item {
              text-align: center;
            }
            .info-label {
              color: #778481;
              font-size: 12px;
              margin-bottom: 5px;
            }
            .info-value {
              color: #0f1620;
              font-size: 16px;
              font-weight: 600;
            }
            .section-title {
              font-size: 18px;
              font-weight: bold;
              color: #0f1620;
              margin-bottom: 15px;
              padding-bottom: 10px;
              border-bottom: 2px solid #de6a40;
            }
            .passenger-table {
              width: 100%;
              border-collapse: collapse;
              margin-bottom: 20px;
            }
            .passenger-table th {
              background: #f9fafb;
              padding: 10px;
              text-align: left;
              font-size: 14px;
              color: #778481;
              border-bottom: 2px solid #e5e7eb;
            }
            .passenger-table td {
              padding: 10px;
              border-bottom: 1px solid #e5e7eb;
              font-size: 14px;
              color: #0f1620;
            }
            .fare-section {
              background: #f9fafb;
              padding: 20px;
              border-radius: 8px;
              margin-bottom: 20px;
              text-align: center;
            }
            .fare-label {
              color: #778481;
              font-size: 14px;
              margin-bottom: 5px;
            }
            .fare-amount {
              color: #0f1620;
              font-size: 20px;
              font-weight: bold;
            }
            .terms-section {
              padding: 20px;
              background: #f9fafb;
              border-radius: 8px;
              margin-bottom: 20px;
            }
            .terms-title {
              font-size: 14px;
              font-weight: bold;
              color: #0f1620;
              margin-bottom: 10px;
            }
            .terms-list {
              font-size: 12px;
              color: #778481;
              line-height: 1.6;
              padding-left: 20px;
            }
            .footer {
              text-align: center;
              padding-top: 20px;
              border-top: 1px solid #e5e7eb;
            }
            .thank-you {
              color: #de6a40;
              font-size: 16px;
              font-weight: 600;
              margin-bottom: 10px;
            }
            .timestamp {
              color: #778481;
              font-size: 12px;
              margin-top: 20px;
            }
            @media print {
              body { background: white; }
              .ticket-container { box-shadow: none; }
            }
          </style>
        </head>
        <body>
          <div class="ticket-container">
            <div class="header">
              <div class="logo-section">
                <h1>RailYatra</h1>
              </div>
              <p style="color: #778481; font-size: 14px;">Your Journey, Our Priority</p>
            </div>

            <div class="journey-section">
              <div class="station-box">
                <div class="station-name">${ticketData.from.stationName}</div>
                <div class="station-code">(${ticketData.from.stationCode})</div>
                <div style="color: #778481; font-size: 12px; margin-bottom: 5px;">Departure</div>
                <div class="time-info">${ticketData.from.departureTime}</div>
                <div class="date-info">${boardingDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div>
              </div>

              <div class="arrow-section">
                <svg class="arrow" viewBox="0 0 60 40" style="width: 60px; height: 40px;">
                  <defs>
                    <linearGradient id="arrowGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" style="stop-color:#de6a40;stop-opacity:1" />
                      <stop offset="100%" style="stop-color:#85443e;stop-opacity:1" />
                    </linearGradient>
                  </defs>
                  <polygon points="0,0 45,0 60,20 45,40 0,40" fill="url(#arrowGradient)" />
                </svg>
              </div>

              <div class="station-box">
                <div class="station-name">${ticketData.to.stationName}</div>
                <div class="station-code">(${ticketData.to.stationCode})</div>
                <div style="color: #778481; font-size: 12px; margin-bottom: 5px;">Arrival</div>
                <div class="time-info">${ticketData.to.arrivalTime}</div>
                <div class="date-info">${arrivalDate.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</div>
              </div>
            </div>

            <div class="info-grid">
              <div class="info-item">
                <div class="info-label">PNR Number</div>
                <div class="info-value">${ticketData.pnr}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Train</div>
                <div class="info-value">${ticketData.train.trainId} / ${ticketData.train.trainName}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Class</div>
                <div class="info-value">${ticketData.classCode.replace(/_/g, " ")}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Distance</div>
                <div class="info-value">${distance.toFixed(0)} KM</div>
              </div>
              <div class="info-item">
                <div class="info-label">Booking Date</div>
                <div class="info-value">${(() => {
                  const istTime = convertUTCToIST(ticketData.bookingTime)
                  return istTime.date
                })()}</div>
              </div>
              <div class="info-item">
                <div class="info-label">Booking Time</div>
                <div class="info-value">${(() => {
                  const istTime = convertUTCToIST(ticketData.bookingTime)
                  return istTime.time
                })()}</div>
              </div>
            </div>

            <div class="section-title">Passenger Details</div>
            <table class="passenger-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Gender</th>
                  <th>Booking Status</th>
                </tr>
              </thead>
              <tbody>
                ${ticketData.passengerDetails
                  .map(
                    (passenger: any, index: number) => `
                  <tr>
                    <td>${index + 1}</td>
                    <td>${passenger.name}</td>
                    <td>${passenger.age}</td>
                    <td>${passenger.gender}</td>
                    <td>${
                      passenger.status === "CONFIRMED"
                        ? `${passenger.status}/${passenger.coachName}/${passenger.statusNumber}`
                        : passenger.status === "WAITING"
                          ? `${passenger.status}/${passenger.statusNumber}`
                          : passenger.status
                    }</td>
                  </tr>
                `,
                  )
                  .join("")}
              </tbody>
            </table>

            <div class="fare-section">
              <div class="fare-label">Total Fare</div>
              <div class="fare-amount">₹ ${ticketData.fareAmount.toFixed(2)}</div>
            </div>

            <div class="terms-section">
              <div class="terms-title">Terms & Conditions</div>
              <ul class="terms-list">
                <li>Please carry a valid ID proof during your journey</li>
                <li>Passengers must arrive at the station at least 30 minutes before departure</li>
                <li>Cancellation charges apply as per railway rules</li>
                <li>This ticket is non-transferable</li>
                <li>Please verify all details before boarding</li>
              </ul>
            </div>

            <div class="footer">
              <div class="thank-you">Thank you for traveling with RailYatra!</div>
              <p style="color: #778481; font-size: 12px;">For queries, contact support@railyatra.com</p>
              <div class="timestamp">Downloaded on: ${new Date().toLocaleString("en-IN")}</div>
            </div>
          </div>
        </body>
        </html>
      `

      printWindow.document.write(ticketHTML)
      printWindow.document.close()
      printWindow.focus()

      setTimeout(() => {
        printWindow.print()
        printWindow.close()
      }, 250)

      toast({
        title: "Success",
        description: "Ticket is ready to download",
      })
    } catch (error) {
      console.error("Error downloading ticket:", error)
      toast({
        title: "Error",
        description: "Failed to download ticket",
        variant: "destructive",
      })
    }
  }

  // CHANGE: Add handler for viewing passengers to cancel
  const handleCancelPassengers = async (pnr: string) => {
    setSelectedPNRForCancellation(pnr)
    setLoadingCancelPassengers(true)
    setShowCancelPassengersModal(true)

    try {
      let result
      if (USE_DUMMY_CANCEL_PASSENGERS) {
        result = DUMMY_CANCEL_PASSENGERS_DATA
      } else {
        const response = await bookingAPI.getPassengers(pnr)
        if (!response.success) {
          toast.error(response.message || "Failed to fetch passengers")
          setShowCancelPassengersModal(false)
          setLoadingCancelPassengers(false)
          return
        }

        if (!response.data || response.data.length === 0) {
          toast.error("No passengers to cancel")
          setShowCancelPassengersModal(false)
          setLoadingCancelPassengers(false)
          return
        }

        result = { passengers: response.data }
      }

      setPassengersForCancellation(result.passengers || [])
      setSelectedPassengersForCancellation(new Set())
    } catch (error) {
      console.error("Error fetching passengers:", error)
      toast.error("Error fetching passengers")
      setShowCancelPassengersModal(false)
    } finally {
      setLoadingCancelPassengers(false)
    }
  }

  // CHANGE: Add handler for passenger selection
  const handlePassengerToggle = (bookingPassengerID: string) => {
    const newSelected = new Set(selectedPassengersForCancellation)
    if (newSelected.has(bookingPassengerID)) {
      newSelected.delete(bookingPassengerID)
    } else {
      newSelected.add(bookingPassengerID)
    }
    setSelectedPassengersForCancellation(newSelected)
  }

  // CHANGE: Add handler for confirm cancellation
  const handleConfirmCancellation = async () => {
    if (selectedPassengersForCancellation.size === 0) {
      toast.error("Please select at least one passenger")
      return
    }

    setShowConfirmCancellationDialog(false)
    setLoadingCancelPassengers(true)

    try {
      const passengerDetails = Array.from(selectedPassengersForCancellation).map((id) => ({
        bookingPassengerID: id,
      }))

      if (USE_DUMMY_CANCEL_PASSENGERS) {
        // Simulate API call with dummy success
        await new Promise((resolve) => setTimeout(resolve, 1000))
        setCancellationResultDialog({
          show: true,
          success: true,
          message: "Cancellation successful",
        })
      } else {
        const response = await bookingAPI.cancelPassengers(selectedPNRForCancellation!, passengerDetails)

        setCancellationResultDialog({
          show: true,
          success: response.success,
          message: response.message || (response.success ? "Cancellation successful" : "Cancellation failed"),
        })
      }
    } catch (error) {
      console.error("Error cancelling passengers:", error)
      setCancellationResultDialog({
        show: true,
        success: false,
        message: "Error during cancellation",
      })
    } finally {
      setLoadingCancelPassengers(false)
    }
  }

  // CHANGE: Add handler for closing cancellation result and refreshing bookings
  const handleCloseCancellationResult = async () => {
    setCancellationResultDialog({ show: false, success: false, message: "" })
    setShowCancelPassengersModal(false)
    setSelectedPNRForCancellation(null)
    setPassengersForCancellation([])
    setSelectedPassengersForCancellation(new Set())

    setLoadingBookings(true)
    await fetchMyBookings()
  }

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 bg-gradient-to-br from-[#de6a40]/10 to-[#85443e]/10 border-2 border-[#de6a40]/30 hover:border-[#de6a40] transition-all shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#778481] mb-1">Total Bookings This Month</p>
                    <h3 className="text-4xl font-black text-[#0f1620]">8</h3>
                    <p className="text-xs text-[#778481] mt-1 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3 text-green-600" />
                      <span className="text-green-600 font-semibold">+3 from last month</span>
                    </p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-[#de6a40] to-[#85443e] rounded-2xl shadow-lg">
                    <Ticket className="w-8 h-8 text-white" />
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-gradient-to-br from-[#edcda2]/30 to-[#b2a992]/20 border-2 border-[#de6a40]/30 hover:border-[#de6a40] transition-all shadow-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-[#778481] mb-1">Upcoming Trip</p>
                    <h4 className="text-lg font-bold text-[#0f1620]">Mumbai → Delhi</h4>
                    <p className="text-xs text-[#778481] mt-1">25 Jan 2025 • 10:00 AM</p>
                    <p className="text-xs font-bold text-[#de6a40] mt-1">PNR: 2345678901</p>
                  </div>
                  <div className="p-4 bg-gradient-to-br from-[#de6a40] to-[#85443e] rounded-2xl shadow-lg">
                    <Train className="w-8 h-8 text-white" />
                  </div>
                </div>
              </Card>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#0f1620] flex items-center gap-2">
                  <Bell className="w-5 h-5 text-[#de6a40]" />
                  Recent Notifications
                </h3>
                <div className="space-y-3">
                  {[
                    { type: "success", message: "Your ticket booking was successful - PNR: 1234567890" },
                    { type: "info", message: "Train 12345 schedule updated - New departure: 10:30 AM" },
                    { type: "warning", message: "Train 67890 cancelled due to maintenance" },
                  ].map((notif, idx) => (
                    <div key={idx} className="p-4 bg-[#edcda2]/20 border-l-4 border-[#de6a40] rounded-lg">
                      <p className="text-sm text-[#0f1620]">{notif.message}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h3 className="text-lg font-bold text-[#0f1620] flex items-center gap-2">
                  <Clock className="w-5 h-5 text-[#de6a40]" />
                  Recent Bookings
                </h3>
                <div className="space-y-3">
                  {[1, 2, 3].map((booking) => (
                    <div
                      key={booking}
                      className="flex items-center justify-between p-4 bg-gradient-to-r from-[#edcda2]/30 to-[#b2a992]/20 rounded-xl border-2 border-[#de6a40]/20 hover:border-[#de6a40] transition-all"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className="p-3 rounded-lg shadow-md"
                          style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
                        >
                          <Ticket className="w-4 h-4 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#0f1620] text-sm">PNR: 2345678901</h4>
                          <p className="text-xs text-[#778481]">Train 12345 - Mumbai to Delhi</p>
                        </div>
                      </div>
                      <span className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs font-bold">Confirmed</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      case "book":
        return (
          <div className="space-y-6">
            {!selectedTrain && bookingStep === "search" && (
              <div>
                <h3 className="text-xl font-bold text-[#0f1620] mb-5 flex items-center gap-2">
                  <Train className="w-6 h-6 text-[#de6a40]" />
                  Search Trains
                </h3>
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div className="relative">
                    <Label htmlFor="from" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      From Station *
                    </Label>
                    <Input
                      id="from"
                      placeholder="Enter source station"
                      // Use fromStationSearch
                      value={fromStationSearch}
                      // Use handleFromStationInput
                      onChange={(e) => handleFromStationInput(e.target.value)}
                      onBlur={handleFromStationBlur}
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                    {showFromDropdown && filteredFromStations.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border-2 border-[#de6a40]/30 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredFromStations.map((station) => (
                          <div
                            key={station.station_code}
                            className="cursor-pointer px-3 py-2 hover:bg-muted"
                            onMouseDown={() => selectFromStation(station)}
                          >
                            {station.station_name} ({station.station_code})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="relative">
                    <Label htmlFor="to" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      To Station *
                    </Label>
                    <Input
                      id="to"
                      placeholder="Enter destination station"
                      // Use toStationSearch
                      value={toStationSearch}
                      // Use handleToStationInput
                      onChange={(e) => handleToStationInput(e.target.value)}
                      onBlur={handleToStationBlur}
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                    {showToDropdown && filteredToStations.length > 0 && (
                      <div className="absolute z-50 w-full mt-1 bg-white border-2 border-[#de6a40]/30 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                        {filteredToStations.map((station) => (
                          <div
                            key={station.station_code}
                            className="cursor-pointer px-3 py-2 hover:bg-muted"
                            onMouseDown={() => selectToStation(station)}
                          >
                            {station.station_name} ({station.station_code})
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <Label htmlFor="date" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      Journey Date *
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      value={journeyDate}
                      onChange={(e) => setJourneyDate(e.target.value)}
                      min={new Date().toISOString().split("T")[0]}
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                  </div>

                  <div className="flex items-end">
                    <Button
                      className="w-full h-10 text-white shadow-md hover:scale-105 font-semibold rounded-lg"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                      onClick={handleSearchTrains}
                      disabled={!isSearchEnabled}
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Search Trains
                    </Button>
                  </div>
                </div>

                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-bold text-[#0f1620]">Available Trains</h4>
                    {searchResults.map((train) => {
                      // Updated to use stations instead of stationData
                      const sourceStation = train.stations.find((s: any) => s.stationCode === fromStation?.code)
                      const destStation = train.stations.find((s: any) => s.stationCode === toStation?.code)
                      const runningDays = getRunningDays(train.weekMask)

                      const selectedClassKey =
                        selectedClass?.trainId === train.trainId && selectedClass?.classId
                          ? `${train.trainId}-${selectedClass.classId}`
                          : null
                      const selectedClassAvailability = selectedClassKey ? classAvailability[selectedClassKey] : null
                      const selectedClassFetched = selectedClassAvailability && !selectedClassAvailability.loading
                      const selectedClassNotAvailable =
                        selectedClassFetched && selectedClassAvailability.status === "Not Available"

                      return (
                        <Card
                          key={train.trainId}
                          className="p-5 border-2 border-[#b2a992]/30 hover:border-[#de6a40] transition-all"
                        >
                          <div className="flex items-start justify-between mb-4">
                            <div>
                              <h4 className="text-xl font-bold text-[#0f1620]">
                                {train.trainName} ({train.trainId})
                              </h4>
                            </div>

                            <div className="flex items-center gap-4">
                              <div className="flex items-center gap-1">
                                <span className="text-xs text-[#778481] mr-2">Runs On:</span>
                                {runningDays.map((d, idx) => (
                                  <span
                                    key={idx}
                                    className={`text-xs font-medium px-1.5 py-0.5 rounded ${
                                      d.runs ? "text-[#0f1620]" : "text-[#778481]/40"
                                    }`}
                                  >
                                    {d.day}
                                  </span>
                                ))}
                              </div>

                              <Button
                                variant="link"
                                className="text-blue-600 hover:text-blue-700 p-0 h-auto"
                                onClick={() => handleShowSchedule(train)}
                              >
                                Train Schedule
                              </Button>
                            </div>
                          </div>

                          <div className="flex items-center justify-between mb-6 pb-4 border-b border-[#b2a992]/30">
                            <div className="flex-1">
                              <p className="text-2xl font-bold text-[#0f1620]">
                                {sourceStation?.departureTime || "--:--"}
                              </p>
                              <p className="text-sm text-[#778481] mt-1">{fromStation?.name}</p>
                              <p className="text-xs text-[#778481]">{journeyDate}</p>
                            </div>

                            <div className="flex-1 flex justify-center">
                              <div className="text-center">
                                <div className="w-32 h-px bg-[#b2a992] my-2"></div>
                              </div>
                            </div>

                            <div className="flex-1 text-right">
                              <p className="text-2xl font-bold text-[#0f1620]">{destStation?.arrivalTime || "--:--"}</p>
                              <p className="text-sm text-[#778481] mt-1">{toStation?.name}</p>
                              <p className="text-xs text-[#778481]">
                                {destStation && sourceStation
                                  ? calculateArrivalDate(journeyDate, destStation.day - sourceStation.day)
                                  : "--"}
                              </p>
                            </div>
                          </div>

                          <div className="mb-4">
                            <p className="text-sm font-medium text-[#778481] mb-3">Select Class:</p>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                              {train.classes.map((cls: any) => {
                                const key = `${train.trainId}-${cls.className}`
                                const availabilityData = classAvailability[key]
                                const isLoading = availabilityData?.loading
                                const hasFetched = availabilityData && !isLoading

                                const isSelected =
                                  selectedClass?.trainId === train.trainId && selectedClass?.classId === cls.className
                                const isNotAvailable = hasFetched && availabilityData.status === "Not Available"

                                return (
                                  <div
                                    key={cls.className}
                                    onClick={() => {
                                      if (hasFetched && !isNotAvailable) {
                                        handleClassSelect(train.trainId, cls.className, availabilityData.status)
                                      }
                                    }}
                                    className={`p-3 rounded-lg border-2 transition-all ${
                                      isNotAvailable
                                        ? "border-gray-300 bg-gray-100 cursor-not-allowed opacity-50"
                                        : isSelected
                                          ? "border-[#de6a40] bg-[#de6a40]/10 cursor-pointer"
                                          : hasFetched
                                            ? "border-[#b2a992]/30 bg-[#edcda2]/20 hover:border-[#de6a40]/50 cursor-pointer"
                                            : "border-[#b2a992]/30 bg-[#edcda2]/20"
                                    }`}
                                  >
                                    {/* Format class name for display */}
                                    <p className="font-bold text-[#0f1620] text-sm mb-1">
                                      {formatClassName(cls.className)}
                                    </p>

                                    {!hasFetched && !isLoading && (
                                      <>
                                        <p className="text-xs mb-2 text-[#de6a40] font-medium">Get Availability</p>
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation()
                                            handleGetAvailability(train.trainId, cls.className)
                                          }}
                                          className="flex items-center gap-1 text-xs text-[#778481] hover:text-[#de6a40] transition-colors"
                                        >
                                          <span>Refresh</span>
                                          <svg
                                            className="w-4 h-4"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                          >
                                            <path
                                              strokeLinecap="round"
                                              strokeLinejoin="round"
                                              strokeWidth={2}
                                              d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
                                            />
                                          </svg>
                                        </button>
                                      </>
                                    )}

                                    {isLoading && (
                                      <div className="flex items-center gap-2 text-xs text-[#778481]">
                                        <div className="w-4 h-4 border-2 border-[#de6a40] border-t-transparent rounded-full animate-spin"></div>
                                        <span>Loading...</span>
                                      </div>
                                    )}

                                    {hasFetched && (
                                      <>
                                        <p
                                          className={`text-sm font-bold mb-1 ${
                                            isNotAvailable
                                              ? "text-gray-500"
                                              : availabilityData.status.startsWith("WL")
                                                ? "text-red-600"
                                                : "text-green-600"
                                          }`}
                                        >
                                          {availabilityData.status}
                                        </p>
                                        <p
                                          className={`text-sm font-semibold ${isNotAvailable ? "text-gray-500" : "text-[#0f1620]"}`}
                                        >
                                          ₹ {availabilityData.fare.toFixed(2)}
                                        </p>
                                      </>
                                    )}
                                  </div>
                                )
                              })}
                            </div>
                          </div>

                          <div className="flex justify-start">
                            <Button
                              onClick={() => handleBookNow(train)}
                              disabled={
                                !selectedClass ||
                                selectedClass.trainId !== train.trainId ||
                                !selectedClassFetched ||
                                selectedClassNotAvailable
                              }
                              className="bg-[#de6a40] hover:bg-[#c55a30] text-white px-8 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                              Book Now
                            </Button>
                          </div>
                        </Card>
                      )
                    })}
                  </div>
                )}
              </div>
            )}

            {/* Passenger count selection section */}
            {bookingStep === "passengerCount" && selectedTrain && (
              <Card className="p-6 border-2 border-[#b2a992]/30 bg-white">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-[#0f1620]">Select Number of Passengers</h3>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSelectedTrain(null)
                      setSelectedClass(null)
                      setBookingStep("search")
                    }}
                    className="border-2 border-[#de6a40] text-[#de6a40]"
                  >
                    Back to Search
                  </Button>
                </div>

                <div className="mb-6 p-4 bg-[#edcda2]/20 rounded-lg">
                  <p className="text-sm text-[#778481] mb-1">Selected Train</p>
                  <p className="font-bold text-[#0f1620]">
                    {selectedTrain.trainId} - {selectedTrain.trainName}
                  </p>
                  <p className="text-sm text-[#778481] mt-2">Selected Class</p>
                  <p className="font-bold text-[#0f1620]">
                    {formatClassName(selectedTrain.selectedClass.className)} - ₹
                    {selectedTrain.selectedClass.fare?.toFixed(2) || "0.00"}
                  </p>
                </div>

                <div className="mb-6">
                  <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Number of Passengers (1-6)</Label>
                  <Input
                    type="number"
                    min="1"
                    max="6"
                    value={numPassengers}
                    onChange={(e) => {
                      const inputValue = e.target.value
                      if (inputValue === "") {
                        setNumPassengers("")
                      } else {
                        const val = Number.parseInt(inputValue)
                        if (!isNaN(val)) {
                          setNumPassengers(Math.min(6, Math.max(1, val)))
                        }
                      }
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === ".") {
                        e.preventDefault()
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value === "") {
                        setNumPassengers(1)
                      }
                    }}
                    className="border-2 border-[#de6a40]/30 bg-white rounded-lg w-32"
                  />
                  <p className="text-xs text-[#778481] mt-1">Maximum 6 passengers per booking</p>
                </div>

                <Button
                  onClick={handlePassengerCountContinue}
                  className="bg-[#de6a40] hover:bg-[#c55a30] text-white px-8"
                >
                  Continue
                </Button>
              </Card>
            )}

            {/* Passenger details section */}
            {bookingStep === "passengerDetails" && (
              <Card className="p-6 border-2 border-[#b2a992]/30 bg-white">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-[#0f1620]">Enter Passenger Details</h3>
                  <Button
                    variant="outline"
                    onClick={() => setBookingStep("passengerCount")}
                    className="border-2 border-[#de6a40] text-[#de6a40]"
                  >
                    Back
                  </Button>
                </div>

                <div className="space-y-6">
                  {passengerDetailsData.map((passenger, index) => (
                    <Card key={index} className="p-4 border-2 border-[#b2a992]/30">
                      <h5 className="font-bold text-[#0f1620] mb-3">Passenger {index + 1}</h5>
                      <div className="grid md:grid-cols-4 gap-4">
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Name *</Label>
                          <Input
                            value={passenger.name}
                            onChange={(e) => handlePassengerDetailChange(index, "name", e.target.value)}
                            placeholder="Enter full name"
                            className="border-2 border-[#de6a40]/30 bg-white rounded-lg"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Age *</Label>
                          <Input
                            type="number"
                            value={passenger.age}
                            onChange={(e) => handlePassengerDetailChange(index, "age", e.target.value)}
                            placeholder="Enter age"
                            className="border-2 border-[#de6a40]/30 bg-white rounded-lg"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Gender *</Label>
                          <Select
                            value={passenger.gender}
                            onValueChange={(val) => handlePassengerDetailChange(index, "gender", val)}
                          >
                            <SelectTrigger className="border-2 border-[#de6a40]/30 bg-white rounded-lg">
                              <SelectValue placeholder="Select" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="male">Male</SelectItem>
                              <SelectItem value="female">Female</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">ID Type *</Label>
                          <Select
                            value={passenger.idType}
                            onValueChange={(val) => handlePassengerDetailChange(index, "idType", val)}
                          >
                            <SelectTrigger className="border-2 border-[#de6a40]/30 bg-white rounded-lg">
                              <SelectValue placeholder="Select ID" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="aadhar">Aadhar Card</SelectItem>
                              <SelectItem value="pan">PAN Card</SelectItem>
                              <SelectItem value="passport">Passport</SelectItem>
                              <SelectItem value="voter">Voter ID</SelectItem>
                              <SelectItem value="driving">Driving License</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>

                <Button
                  onClick={handleProceedToReview}
                  className="mt-6 bg-[#de6a40] hover:bg-[#c55a30] text-white px-8"
                >
                  Proceed to Review
                </Button>
              </Card>
            )}

            {/* Review section */}
            {bookingStep === "review" && (
              <Card className="p-6 border-2 border-[#b2a992]/30 bg-white">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-xl font-bold text-[#0f1620]">Review Booking Details</h3>
                  <Button
                    variant="outline"
                    onClick={() => setBookingStep("passengerDetails")}
                    className="border-2 border-[#de6a40] text-[#de6a40]"
                  >
                    Edit Details
                  </Button>
                </div>

                <div className="space-y-6">
                  {/* Journey Details */}
                  <div className="p-4 bg-[#edcda2]/20 rounded-lg">
                    <h4 className="font-bold text-[#0f1620] mb-3">Journey Details</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-[#778481]">From Station</p>
                        <p className="font-semibold text-[#0f1620]">
                          {fromStation?.name} ({fromStation?.code})
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#778481]">To Station</p>
                        <p className="font-semibold text-[#0f1620]">
                          {toStation?.name} ({toStation?.code})
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#778481]">Journey Date</p>
                        <p className="font-semibold text-[#0f1620]">{journeyDate}</p>
                      </div>
                    </div>
                  </div>

                  {/* Train Details */}
                  <div className="p-4 bg-[#edcda2]/20 rounded-lg">
                    <h4 className="font-bold text-[#0f1620] mb-3">Train Details</h4>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-[#778481]">Train</p>
                        <p className="font-semibold text-[#0f1620]">
                          {selectedTrain.trainId} - {selectedTrain.trainName}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#778481]">Class</p>
                        {/* Format class name for display */}
                        <p className="font-semibold text-[#0f1620]">
                          {formatClassName(selectedTrain.selectedClass.className)}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#778481]">Fare per Passenger</p>
                        {/* Use fare from classAvailability and format class name */}
                        <p className="font-semibold text-[#de6a40]">
                          ₹{selectedTrain.selectedClass.fare?.toFixed(2) || "0.00"}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-[#778481]">Number of Passengers</p>
                        <p className="font-semibold text-[#0f1620]">{numPassengers}</p>
                      </div>
                    </div>
                  </div>

                  {/* Passenger Details */}
                  <div className="p-4 bg-[#edcda2]/20 rounded-lg">
                    <h4 className="font-bold text-[#0f1620] mb-3">Passenger Details</h4>
                    <div className="space-y-3">
                      {passengerDetailsData.map((passenger, index) => (
                        <div key={index} className="flex items-center gap-4 p-3 bg-white rounded-lg">
                          <span className="font-bold text-[#de6a40]">{index + 1}.</span>
                          <div className="flex-1 grid grid-cols-4 gap-4">
                            <div>
                              <p className="text-xs text-[#778481]">Name</p>
                              <p className="font-semibold text-[#0f1620]">{passenger.name}</p>
                            </div>
                            <div>
                              <p className="text-xs text-[#778481]">Age</p>
                              <p className="font-semibold text-[#0f1620]">{passenger.age}</p>
                            </div>
                            <div>
                              <p className="text-xs text-[#778481]">Gender</p>
                              <p className="font-semibold text-[#0f1620] capitalize">{passenger.gender}</p>
                            </div>
                            <div>
                              <p className="text-xs text-[#778481]">ID Type</p>
                              <p className="font-semibold text-[#0f1620] capitalize">{passenger.idType}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Fare */}
                  <div className="py-3 px-4 bg-gradient-to-r from-[#de6a40] to-[#85443e] rounded-lg text-white shadow-md">
                    <div className="flex items-center justify-between">
                      <span className="text-base font-semibold">Total Fare</span>
                      <span className="text-xl font-bold">
                        ₹
                        {(
                          (selectedTrain.selectedClass.fare || 0) *
                          (typeof numPassengers === "number" ? numPassengers : Number.parseInt(numPassengers, 10) || 1)
                        ).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={handleProceedToPayment}
                  className="mt-6 w-full bg-gradient-to-r from-[#de6a40] to-[#85443e] hover:from-[#c55a30] hover:to-[#6d352f] text-white py-4 text-base font-semibold shadow-md"
                >
                  Proceed to Payment
                </Button>
              </Card>
            )}
          </div>
        )

      case "pnr":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#0f1620] mb-5 flex items-center gap-2">
              <Search className="w-6 h-6 text-[#de6a40]" />
              Check PNR Status
            </h3>
            <div className="flex gap-3 mb-6">
              <Input
                placeholder="Enter 10-digit PNR number"
                className="flex-1 border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-12 rounded-lg"
                maxLength={10}
                value={pnrNumber}
                onChange={(e) => {
                  const value = e.target.value.replace(/\D/g, "")
                  setPnrNumber(value)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && pnrNumber.length === 10) {
                    handleCheckPNRStatus()
                  }
                }}
              />
              <Button
                className="h-12 px-8 text-white shadow-md hover:scale-105 font-semibold rounded-lg"
                style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                onClick={handleCheckPNRStatus}
                disabled={loadingPnr || pnrNumber.length !== 10}
              >
                <Search className="w-4 h-4 mr-2" />
                {loadingPnr ? "Checking..." : "Check Status"}
              </Button>
            </div>

            {!pnrStatus && !loadingPnr && (
              <p className="text-sm text-[#778481] text-center py-8">
                Enter a PNR number above to check the current status of your booking
              </p>
            )}

            {loadingPnr && (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#de6a40] mx-auto"></div>
                <p className="text-sm text-[#778481] mt-4">Fetching PNR status...</p>
              </div>
            )}

            {pnrStatus && (
              <Card className="p-6 border-2 border-[#de6a40]/30 bg-gradient-to-br from-[#edcda2]/20 to-[#b2a992]/10">
                <div className="space-y-6">
                  {/* PNR and Train Info */}
                  <div className="border-b-2 border-[#de6a40]/20 pb-4">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-2xl font-black text-[#0f1620]">PNR: {pnrStatus.pnr}</h4>
                        <p className="text-sm text-[#778481] mt-1">Booking Reference Number</p>
                      </div>
                      <div className="p-4 bg-gradient-to-br from-[#de6a40] to-[#85443e] rounded-xl shadow-lg">
                        <Ticket className="w-8 h-8 text-white" />
                      </div>
                    </div>
                    <div className="grid md:grid-cols-2 gap-4">
                      <div className="bg-white/50 p-4 rounded-lg">
                        <p className="text-xs font-semibold text-[#778481] mb-1">Train ID</p>
                        <p className="text-lg font-bold text-[#0f1620]">{pnrStatus.train.trainId}</p>
                      </div>
                      <div className="bg-white/50 p-4 rounded-lg">
                        <p className="text-xs font-semibold text-[#778481] mb-1">Train Name</p>
                        <p className="text-lg font-bold text-[#0f1620]">{pnrStatus.train.trainName}</p>
                      </div>
                    </div>
                  </div>

                  {/* Journey Details */}
                  <div className="border-b-2 border-[#de6a40]/20 pb-4">
                    <h5 className="text-lg font-bold text-[#0f1620] mb-3 flex items-center gap-2">
                      <Train className="w-5 h-5 text-[#de6a40]" />
                      Journey Details
                    </h5>
                    <div className="grid md:grid-cols-3 gap-4">
                      <div className="bg-white/50 p-4 rounded-lg">
                        <p className="text-xs font-semibold text-[#778481] mb-1">Boarding Date</p>
                        <p className="text-base font-bold text-[#0f1620]">{pnrStatus.boardingDate}</p>
                      </div>
                      <div className="bg-white/50 p-4 rounded-lg">
                        <p className="text-xs font-semibold text-[#778481] mb-1">From Station</p>
                        <p className="text-base font-bold text-[#0f1620]">
                          {pnrStatus.from.stationName} ({pnrStatus.from.stationCode})
                        </p>
                      </div>
                      <div className="bg-white/50 p-4 rounded-lg">
                        <p className="text-xs font-semibold text-[#778481] mb-1">To Station</p>
                        <p className="text-base font-bold text-[#0f1620]">
                          {pnrStatus.to.stationName} ({pnrStatus.to.stationCode})
                        </p>
                      </div>
                    </div>
                    <div className="mt-3 bg-white/50 p-4 rounded-lg">
                      <p className="text-xs font-semibold text-[#778481] mb-1">Class</p>
                      <p className="text-base font-bold text-[#0f1620]">{formatClassName(pnrStatus.classCode)}</p>
                    </div>
                  </div>

                  {/* Passenger Details */}
                  <div className="border-b-2 border-[#de6a40]/20 pb-4">
                    <h5 className="text-lg font-bold text-[#0f1620] mb-3 flex items-center gap-2">
                      <User className="w-5 h-5 text-[#de6a40]" />
                      Passenger Details
                    </h5>
                    <div className="space-y-3">
                      {pnrStatus.passengerDetails.map((passenger: any, index: number) => (
                        <div
                          key={index}
                          className="bg-white/50 p-4 rounded-lg flex items-center justify-between border-2 border-[#b2a992]/20"
                        >
                          <div>
                            <p className="font-bold text-[#0f1620]">Passenger {index + 1}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-semibold text-[#778481] mb-1">Booking Status</p>
                            {passenger.status === "CONFIRMED" ? (
                              <p className="text-sm font-bold text-green-600">
                                {passenger.status}/{passenger.coachName}/{passenger.statusNumber}
                              </p>
                            ) : passenger.status === "WAITING" ? (
                              <p className="text-sm font-bold text-orange-600">
                                {passenger.status}/{passenger.statusNumber}
                              </p>
                            ) : (
                              <p className="text-sm font-bold text-red-600">{passenger.status}</p>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Total Fare */}
                  <div className="bg-gradient-to-r from-[#de6a40] to-[#85443e] p-4 rounded-lg text-white">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-xs font-semibold opacity-90">Total Fare</p>
                        <p className="text-xl font-bold mt-1">₹ {pnrStatus.fareAmount?.toFixed(2) || "0.00"}</p>
                      </div>
                      <div className="p-2 bg-white/20 rounded-lg">
                        <CalendarDays className="w-5 h-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            )}
          </div>
        )

      case "history":
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-xl font-bold text-[#0f1620] flex items-center gap-2">
                <History className="w-6 h-6 text-[#de6a40]" />
                My Bookings
              </h3>
            </div>

            {loadingBookings ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#de6a40]"></div>
              </div>
            ) : myBookings.length === 0 ? (
              <Card className="p-8 text-center border-2 border-[#b2a992]/30">
                <p className="text-[#778481] text-lg">No bookings yet...Book Ticket to get started</p>
              </Card>
            ) : (
              <div className="space-y-3">
                {myBookings.map((booking, idx) => (
                  <Card key={idx} className="p-5 border-2 border-[#b2a992]/30 hover:border-[#de6a40] transition-all">
                    <div className="flex items-center justify-between mb-4">
                      <div></div>
                      <div className={`px-3 py-1 rounded-full text-xs font-bold ${getBookingStatus(booking).color}`}>
                        {getBookingStatus(booking).status}
                      </div>
                    </div>
                    {/* CHANGE: Increased negative margin-top from -mt-2 to -mt-6 to push the details section up */}
                    <div className="flex items-center justify-between -mt-6">
                      <div className="flex items-center gap-4">
                        <div
                          className="p-3 rounded-lg shadow-md"
                          style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
                        >
                          <Ticket className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <h4 className="font-bold text-[#0f1620]">PNR: {booking.pnr}</h4>
                          <p className="text-sm text-[#778481]">
                            {booking.trainId} - {booking.trainName}
                          </p>
                          <p className="text-sm text-[#778481]">
                            {booking.fromStationName} ({booking.fromStationCode}) → {booking.toStationName} (
                            {booking.toStationCode})
                          </p>
                          <p className="text-xs text-[#778481] mt-1">
                            Boarding Date:{" "}
                            {new Date(booking.boardingDate).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })}
                          </p>
                          {/* <p className="text-xs text-[#778481]">Class: {booking.classCode.replace(/_/g, " ")}</p> */}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-[#0f1620]">₹ {booking.totalFare.toFixed(2)}</p>
                        <p className="text-xs text-[#778481]">Total Fare</p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <Button
                        size="sm"
                        className="text-white rounded-lg"
                        style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                        onClick={() => handleViewTicket(booking.pnr)} // Added call to handleViewTicket
                      >
                        <Eye className="w-3 h-3 mr-1" />
                        View Ticket
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-2 border-[#de6a40] text-[#de6a40] rounded-lg bg-transparent hover:bg-[#de6a40] hover:text-white"
                        onClick={() => handleDownloadTicket(booking.pnr)} // Added call to handleDownloadTicket
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download E-Ticket
                      </Button>
                      {/* CHANGE: Add Cancel Passengers button */}
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-2 border-red-500 text-red-500 rounded-lg bg-transparent hover:bg-red-500 hover:text-white"
                        onClick={() => handleCancelPassengers(booking.pnr)}
                      >
                        <X className="w-3 h-3 mr-1" />
                        Cancel Passengers
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )

      case "chart":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#0f1620] mb-5 flex items-center gap-2">
              <CalendarDays className="w-6 h-6 text-[#de6a40]" />
              View Prepared Charts
            </h3>

            <div className="grid md:grid-cols-3 gap-4 mb-6">
              <div>
                <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Train Number</Label>
                <Input
                  placeholder="Enter train number"
                  className="border-2 border-[#de6a40]/30 bg-[#edcda2]/20 rounded-lg"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Journey Date</Label>
                <Input type="date" className="border-2 border-[#de6a40]/30 bg-[#edcda2]/20 rounded-lg" />
              </div>
              <div className="flex items-end">
                <Button
                  className="w-full text-white shadow-md hover:scale-105 font-semibold rounded-lg"
                  style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                  onClick={() => {
                    // API Call: CHART_ENDPOINTS.GET_BY_TRAIN
                  }}
                >
                  <Search className="w-4 h-4 mr-2" />
                  View Chart
                </Button>
              </div>
            </div>

            <Card className="p-6 border-2 border-[#b2a992]/30">
              <h4 className="text-lg font-bold text-[#0f1620] mb-4">Coach A1 - 3AC</h4>
              <div className="grid grid-cols-8 gap-2">
                {Array.from({ length: 72 }, (_, i) => i + 1).map((berth) => (
                  <div
                    key={berth}
                    className={`p-3 rounded-lg text-center border-2 ${
                      berth % 3 === 0
                        ? "bg-green-100 border-green-500"
                        : berth % 3 === 1
                          ? "bg-yellow-100 border-yellow-500"
                          : "bg-gray-100 border-gray-300"
                    }`}
                  >
                    <p className="text-xs font-bold">{berth}</p>
                    <p className="text-xs">{berth % 3 === 0 ? "CNF" : berth % 3 === 1 ? "RAC" : "AVL"}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-green-100 border-2 border-green-500 rounded"></div>
                  <span className="text-[#778481]">Confirmed</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-100 border-2 border-yellow-500 rounded"></div>
                  <span className="text-[#778481]">RAC</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-gray-100 border-2 border-gray-300 rounded"></div>
                  <span className="text-[#778481]">Available</span>
                </div>
              </div>
            </Card>
          </div>
        )

      case "profile":
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="p-6 border-2 border-[#de6a40]/30">
                <h3 className="text-lg font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                  <User className="w-5 h-5 text-[#de6a40]" />
                  Personal Details
                </h3>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Full Name</Label>
                    <Input defaultValue="John Doe" className="border-2 border-[#de6a40]/30 rounded-lg" />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm font-semibold text-[#0f1620] mb-2 block text-sm">Age</Label>
                      <Input type="number" defaultValue="30" className="border-2 border-[#de6a40]/30 rounded-lg" />
                    </div>
                    <div>
                      <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Gender</Label>
                      <Select defaultValue="male">
                        <SelectTrigger className="border-2 border-[#de6a40]/30 rounded-lg">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Email</Label>
                    <Input
                      type="email"
                      defaultValue="john@example.com"
                      className="border-2 border-[#de6a40]/30 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Phone</Label>
                    <Input
                      type="tel"
                      defaultValue="+91 98765 43210"
                      className="border-2 border-[#de6a40]/30 rounded-lg"
                    />
                  </div>
                  <Button
                    className="w-full text-white rounded-lg"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    onClick={() => {
                      // API Call: Update profile
                      toast({
                        title: "Profile Updated",
                        description: "Profile updated successfully!",
                      })
                    }}
                  >
                    Update Profile
                  </Button>
                </div>
              </Card>

              <Card className="p-6 border-2 border-[#de6a40]/30">
                <h3 className="text-lg font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                  <Lock className="w-5 h-5 text-[#de6a40]" />
                  Change Password
                </h3>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Current Password</Label>
                    <Input type="password" className="border-2 border-[#de6a40]/30 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">New Password</Label>
                    <Input type="password" className="border-2 border-[#de6a40]/30 rounded-lg" />
                  </div>
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Confirm New Password</Label>
                    <Input type="password" className="border-2 border-[#de6a40]/30 rounded-lg" />
                  </div>
                  <Button
                    className="w-full text-white rounded-lg"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    onClick={() => {
                      // API Call: Change password
                      toast({
                        title: "Password Changed",
                        description: "Password changed successfully!",
                      })
                    }}
                  >
                    Change Password
                  </Button>
                </div>
              </Card>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <DashboardLayout role="passenger" onNavigate={setActiveSection}>
      <div className="space-y-5">
        <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">{renderContent()}</Card>
      </div>

      {showScheduleModal && selectedSchedule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-6xl w-full max-h-[90vh] overflow-hidden shadow-2xl">
            <div
              className="p-4 flex items-center justify-between"
              style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
            >
              <h3 className="text-xl font-bold text-white">Train Schedule</h3>
              <button
                onClick={() => setShowScheduleModal(false)}
                className="text-white hover:text-gray-200 text-2xl leading-none w-8 h-8 flex items-center justify-center rounded-full hover:bg-white/20"
              >
                ×
              </button>
            </div>

            <div className="p-4 bg-[#edcda2]/20 border-b-2 border-[#de6a40]/30">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-3">
                <div>
                  <p className="text-xs text-[#778481] font-medium">Train Number</p>
                  <p className="font-bold text-[#0f1620]">{selectedSchedule.trainId}</p>
                </div>
                <div>
                  <p className="text-xs text-[#778481] font-medium">Train Name</p>
                  <p className="font-bold text-[#0f1620]">{selectedSchedule.trainName}</p>
                </div>
                <div>
                  <p className="text-xs text-[#778481] font-medium">From Station</p>
                  {/* Updated to use 'stations' instead of 'stationData' */}
                  <p className="font-bold text-[#0f1620]">{selectedSchedule.stations[0]?.stationName || "--"}</p>
                </div>
                <div>
                  <p className="text-xs text-[#778481] font-medium">Destination Station</p>
                  {/* Updated to use 'stations' instead of 'stationData' */}
                  <p className="font-bold text-[#0f1620]">
                    {selectedSchedule.stations[selectedSchedule.stations.length - 1]?.stationName || "--"}
                  </p>
                </div>
              </div>

              {/* Running Days - updated colors */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-[#778481] font-medium">Runs On:</span>
                {getRunningDays(selectedSchedule.weekMask).map((d, idx) => (
                  <span
                    key={idx}
                    className={`text-xs font-medium px-2 py-1 rounded ${
                      d.runs ? "bg-[#de6a40]/20 text-[#de6a40] border border-[#de6a40]/30" : "bg-gray-100 text-gray-400"
                    }`}
                  >
                    {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"][idx]}
                  </span>
                ))}
              </div>
            </div>

            <div className="overflow-auto max-h-[calc(90vh-250px)]">
              <table className="w-full">
                <thead className="sticky top-0" style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}>
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">S.N.</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Station Code</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Station Name</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Arrival Time</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Departure Time</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Distance</th>
                    <th className="px-4 py-3 text-left text-sm font-semibold text-white">Day</th>
                  </tr>
                </thead>
                <tbody>
                  {selectedSchedule.stations
                    .sort((a: any, b: any) => a.order - b.order)
                    .map((station: any, idx: number) => (
                      <tr key={idx} className={idx % 2 === 0 ? "bg-[#edcda2]/10" : "bg-white"}>
                        <td className="px-4 py-3 text-sm text-[#0f1620]">{station.order}</td>
                        <td className="px-4 py-3 text-sm font-medium text-[#de6a40]">{station.stationCode}</td>
                        <td className="px-4 py-3 text-sm text-[#0f1620]">{station.stationName}</td>
                        <td className="px-4 py-3 text-sm text-[#778481]">{station.arrivalTime || "--"}</td>
                        <td className="px-4 py-3 text-sm text-[#778481]">{station.departureTime || "--"}</td>
                        <td className="px-4 py-3 text-sm text-[#778481]">{station.distanceFromSource} km</td>
                        <td className="px-4 py-3 text-sm text-[#778481]">Day {station.day}</td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      <AlertDialog open={showBookingResultModal}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{bookingResult?.success ? "Payment Successful" : "Booking Failed"}</AlertDialogTitle>
            <AlertDialogDescription className="text-center space-y-2">
              {bookingResult?.success ? (
                <>
                  <div className="text-base font-medium text-foreground">{bookingResult.message}</div>
                  {bookingResult.pnr && (
                    <div className="text-lg font-bold text-foreground">PNR: {bookingResult.pnr}</div>
                  )}
                  <div className="text-sm text-muted-foreground">
                    You may download your ticket from the My Bookings section
                  </div>
                </>
              ) : (
                <div className="text-base text-foreground">{bookingResult?.message}</div>
              )}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogAction
              onClick={handleBookingResultOk}
              className="bg-gradient-to-r from-[#de6a40] to-[#85443e] hover:from-[#c55a30] hover:to-[#6d352f]"
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Dialog open={showTicketModal} onOpenChange={setShowTicketModal}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>E-Ticket Details</DialogTitle>
            <DialogDescription className="sr-only">
              View your e-ticket details including journey information, passenger details, and fare
            </DialogDescription>
          </DialogHeader>

          {viewTicketData && (
            <div className="bg-gradient-to-br from-orange-50 to-amber-50 p-6 rounded-lg">
              {/* Header */}
              <div className="text-center border-b-2 border-[#de6a40] pb-4 mb-6">
                <h2 className="text-3xl font-bold text-[#de6a40] mb-2">RailYatra</h2>
                <p className="text-sm text-[#778481]">Your Journey, Our Priority</p>
              </div>

              {/* Journey Section */}
              <div className="flex items-center justify-between mb-6 bg-white p-6 rounded-lg shadow-sm">
                <div className="flex-1 text-center">
                  <p className="text-xl font-bold text-[#0f1620] mb-1">{viewTicketData.from.stationName}</p>
                  <p className="text-sm text-[#778481] mb-3">({viewTicketData.from.stationCode})</p>
                  <p className="text-xs text-[#778481] mb-1">Departure</p>
                  <p className="text-lg font-semibold text-[#0f1620]">{viewTicketData.from.departureTime}</p>
                  <p className="text-sm text-[#778481] mt-1">
                    {new Date(viewTicketData.boardingDate).toLocaleDateString("en-IN", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>
                </div>

                <div className="flex-[0.3] flex justify-center items-center">
                  <div className="relative">
                    <div
                      className="w-20 h-10"
                      style={{
                        background: "linear-gradient(to right, #de6a40, #85443e)",
                        clipPath: "polygon(0 0, 75% 0, 100% 50%, 75% 100%, 0 100%)",
                      }}
                    />
                  </div>
                </div>

                <div className="flex-1 text-center">
                  <p className="text-xl font-bold text-[#0f1620] mb-1">{viewTicketData.to.stationName}</p>
                  <p className="text-sm text-[#778481] mb-3">({viewTicketData.to.stationCode})</p>
                  <p className="text-xs text-[#778481] mb-1">Arrival</p>
                  <p className="text-lg font-semibold text-[#0f1620]">{viewTicketData.to.arrivalTime}</p>
                  <p className="text-sm text-[#778481] mt-1">
                    {(() => {
                      const boardingDate = new Date(viewTicketData.boardingDate)
                      const arrivalDate = new Date(boardingDate)
                      arrivalDate.setDate(arrivalDate.getDate() + (viewTicketData.to.day - viewTicketData.from.day))
                      return arrivalDate.toLocaleDateString("en-IN", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })
                    })()}
                  </p>
                </div>
              </div>

              {/* Info Grid */}
              <div className="grid grid-cols-3 gap-4 mb-6">
                {[
                  { label: "PNR Number", value: viewTicketData.pnr },
                  {
                    label: "Train",
                    value: `${viewTicketData.train.trainId} / ${viewTicketData.train.trainName}`,
                  },
                  { label: "Class", value: viewTicketData.classCode.replace(/_/g, " ") },
                  {
                    label: "Distance",
                    value: `${(viewTicketData.to.distanceFromSource - viewTicketData.from.distanceFromSource).toFixed(0)} KM`,
                  },
                  // CHANGE: Convert booking time from UTC to IST for PDF
                  {
                    label: "Booking Date",
                    value: viewTicketData.bookingTime ? convertUTCToIST(viewTicketData.bookingTime).date : "N/A",
                  },
                  {
                    label: "Booking Time",
                    value: viewTicketData.bookingTime ? convertUTCToIST(viewTicketData.bookingTime).time : "N/A",
                  },
                ].map((item, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg text-center shadow-sm">
                    <p className="text-xs text-[#778481] mb-1">{item.label}</p>
                    <p className="text-sm font-semibold text-[#0f1620]">{item.value}</p>
                  </div>
                ))}
              </div>

              {/* Passenger Details */}
              <div className="bg-white p-6 rounded-lg shadow-sm mb-6">
                <h3 className="text-lg font-bold text-[#0f1620] mb-4 pb-2 border-b-2 border-[#de6a40]">
                  Passenger Details
                </h3>
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-50 border-b-2 border-gray-200">
                      <th className="text-left p-3 text-sm text-[#778481]">#</th>
                      <th className="text-left p-3 text-sm text-[#778481]">Name</th>
                      <th className="text-left p-3 text-sm text-[#778481]">Age</th>
                      <th className="text-left p-3 text-sm text-[#778481]">Gender</th>
                      <th className="text-left p-3 text-sm text-[#778481]">Booking Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {viewTicketData.passengerDetails.map((passenger: any, index: number) => (
                      <tr key={index} className="border-b border-gray-100">
                        <td className="p-3 text-sm text-[#0f1620]">{index + 1}</td>
                        <td className="p-3 text-sm text-[#0f1620]">{passenger.name}</td>
                        <td className="p-3 text-sm text-[#0f1620]">{passenger.age}</td>
                        <td className="p-3 text-sm text-[#0f1620]">{passenger.gender}</td>
                        <td className="p-3 text-sm text-[#0f1620]">
                          {passenger.status === "CONFIRMED"
                            ? `${passenger.status}/${passenger.coachName}/${passenger.statusNumber}`
                            : passenger.status === "WAITING"
                              ? `${passenger.status}/${passenger.statusNumber}`
                              : passenger.status}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Fare */}
              <div className="bg-white p-6 rounded-lg shadow-sm mb-6 text-center">
                <p className="text-sm text-[#778481] mb-2">Total Fare</p>
                <p className="text-4xl font-bold text-[#0f1620]">₹ {viewTicketData.fareAmount.toFixed(2)}</p>
              </div>

              {/* Terms */}
              <div className="bg-white p-6 rounded-lg shadow-sm mb-4">
                <h4 className="text-sm font-bold text-[#0f1620] mb-3">Terms & Conditions</h4>
                <ul className="text-xs text-[#778481] space-y-1 list-disc list-inside">
                  <li>Please carry a valid ID proof during your journey</li>
                  <li>Passengers must arrive at the station at least 30 minutes before departure</li>
                  <li>Cancellation charges apply as per railway rules</li>
                  <li>This ticket is non-transferable</li>
                  <li>Please verify all details before boarding</li>
                </ul>
              </div>

              {/* Footer */}
              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-[#de6a40] font-semibold mb-2">Thank you for traveling with RailYatra!</p>
                <p className="text-xs text-[#778481]">For queries, contact support@railyatra.com</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Passenger Cancellation Modal */}
      <Dialog open={showCancelPassengersModal} onOpenChange={setShowCancelPassengersModal}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Select Passengers to Cancel</DialogTitle>
            <DialogDescription className="sr-only">Select passengers for cancellation</DialogDescription>
          </DialogHeader>

          {loadingCancelPassengers ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#de6a40]"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {passengersForCancellation.length === 0 ? (
                <p className="text-center text-[#778481]">No passengers available</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {passengersForCancellation.map((passenger, idx) => (
                    <div
                      key={passenger.bookingPassengerID}
                      className="flex items-center gap-3 p-3 border border-[#b2a992]/30 rounded-lg"
                    >
                      <input
                        type="checkbox"
                        id={`passenger-${passenger.bookingPassengerID}`}
                        checked={selectedPassengersForCancellation.has(passenger.bookingPassengerID)}
                        onChange={() => handlePassengerToggle(passenger.bookingPassengerID)}
                        className="w-4 h-4 rounded border-[#de6a40] cursor-pointer"
                      />
                      <label htmlFor={`passenger-${passenger.bookingPassengerID}`} className="flex-1 cursor-pointer">
                        <p className="font-semibold text-[#0f1620]">
                          Passenger {idx + 1}: {passenger.name}
                        </p>
                        <p className="text-sm text-[#778481]">
                          Age: {passenger.age} | Gender: {passenger.gender}
                        </p>
                      </label>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 pt-4">
                <Button variant="outline" onClick={() => setShowCancelPassengersModal(false)} className="flex-1">
                  Close
                </Button>
                <Button
                  onClick={() => setShowConfirmCancellationDialog(true)}
                  disabled={selectedPassengersForCancellation.size === 0}
                  className="flex-1 bg-red-500 hover:bg-red-600 text-white"
                >
                  Confirm Cancellation
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confirm Cancellation Dialog */}
      <AlertDialog open={showConfirmCancellationDialog} onOpenChange={setShowConfirmCancellationDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirm Cancellation</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to cancel ticket for {selectedPassengersForCancellation.size} selected passenger(s)?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleConfirmCancellation} className="bg-red-500 hover:bg-red-600">
              Yes, Cancel Ticket
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Cancellation Result Dialog */}
      <AlertDialog open={cancellationResultDialog.show} onOpenChange={() => {}}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {cancellationResultDialog.success ? "Cancellation Successful" : "Cancellation Failed"}
            </AlertDialogTitle>
            <AlertDialogDescription>{cancellationResultDialog.message}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction
              onClick={handleCloseCancellationResult}
              className={
                cancellationResultDialog.success ? "bg-green-500 hover:bg-green-600" : "bg-red-500 hover:bg-red-600"
              }
            >
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {}
      {}
    </DashboardLayout>
  )
}
