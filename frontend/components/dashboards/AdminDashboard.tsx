"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import DashboardLayout from "@/components/layout/DashboardLayout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import {
  Train,
  IndianRupee,
  AlertTriangle,
  Bell,
  Plus,
  Edit,
  Send,
  BarChart3,
  Download,
  Users,
  XCircle,
  Eye,
  X,
} from "lucide-react"
import { trainAPI } from "@/lib/api"
import { Calendar } from "@/components/ui/calendar" // Assuming Calendar component is available
import { STATIONS } from "@/lib/stations"
import { userAPI } from "@/lib/api"

export default function AdminDashboard() {
  const router = useRouter()
  const [activeSection, setActiveSection] = useState("overview")
  const { toast } = useToast()

  const [profileData, setProfileData] = useState<{
    name: string
    email: string
    phone: string
  } | null>(null)
  const [loadingProfile, setLoadingProfile] = useState(false)
  const USE_DUMMY_PROFILE = false // Set to true for design testing

  // Start: Modified state variables for adding train
  const [addTrainStep, setAddTrainStep] = useState(1)
  const [trainId, setTrainId] = useState("")
  const [trainName, setTrainName] = useState("")
  const [runningDays, setRunningDays] = useState<boolean[]>(Array(7).fill(false))
  const [scheduleType, setScheduleType] = useState<"always" | "once">("always")
  const [selectedDates, setSelectedDates] = useState<Date[]>([]) // Renamed from scheduleDates for clarity with Date objects
  const [scheduleDatesISO, setScheduleDatesISO] = useState<string[]>([]) // For API submission
  const [numClasses, setNumClasses] = useState(0) // This state is not used in the form but kept for context
  const [classesInfo, setClassesInfo] = useState<{
    [key: string]: { selected: boolean; coaches: number }
  }>({
    TIER_1_AC: { selected: false, coaches: 0 },
    TIER_2_AC: { selected: false, coaches: 0 },
    TIER_3_AC: { selected: false, coaches: 0 },
    SLEEPER: { selected: false, coaches: 0 },
    SECOND_SITTING: { selected: false, coaches: 0 },
    CHAIR_CAR: { selected: false, coaches: 0 },
    EXECUTIVE_CHAIR_CAR: { selected: false, coaches: 0 },
  })
  const [numStations, setNumStations] = useState(0)
  const [stations, setStations] = useState<
    Array<{
      stationCode: string
      stationName: string
      arrivalTime: string
      departureTime: string
      distanceFromSource: number
      order: number
      day: number
    }>
  >([])
  const [stationList, setStationList] = useState<Array<{ station_code: string; station_name: string }>>(STATIONS)
  // End: Modified state variables for adding train

  // State for train removal, schedule/fare updates, cancellation, and analytics
  const [selectedTrain, setSelectedTrain] = useState("") // For train removal and schedule/fare update
  const [scheduleForm, setScheduleForm] = useState({ stations: "" })
  const [dateRange, setDateRange] = useState({ start: "", end: "" })
  const [cancellationReason, setCancellationReason] = useState("")
  const [reportType, setReportType] = useState("")
  const [notification, setNotification] = useState({ title: "", body: "" })

  const [cancelTrainConfirmation, setCancelTrainConfirmation] = useState({
    show: false,
    trainId: "",
    journeyDate: "",
  })
  const [cancelTrainResponse, setCancelTrainResponse] = useState({
    show: false,
    message: "",
    success: false,
  })

  const [stationSearch, setStationSearch] = useState<string[]>([])
  const [showStationDropdown, setShowStationDropdown] = useState<boolean[]>([])
  const [stationSelected, setStationSelected] = useState<boolean[]>(Array(numStations || 0).fill(false))

  // Start: Replaced useEffect for station fetching
  useEffect(() => {
    setStationList(STATIONS)
    setFilteredStations(
      STATIONS.map((s) => ({
        stationCode: s.station_code,
        stationName: s.station_name,
      })),
    )
  }, [])
  // End: Replaced useEffect for station fetching

  useEffect(() => {
    if (activeSection === "profile") {
      fetchProfileData()
    }
  }, [activeSection])

  useEffect(() => {
    if (numStations) {
      setStations(
        Array.from({ length: numStations }, (_, i) => ({
          stationCode: "",
          stationName: "",
          arrivalTime: "",
          departureTime: "",
          distanceFromSource: 0,
          order: i + 1,
          day: 1,
        })),
      )
      setStationSearch(new Array(numStations).fill(""))
      setShowStationDropdown(new Array(numStations).fill(false))
      setStationSelected(Array(numStations).fill(false)) // Reset stationSelected state
    }
  }, [numStations])

  // Filtered stations for autocomplete dropdowns
  const [filteredStations, setFilteredStations] = useState<Array<{ stationCode: string; stationName: string }>>([])

  // Start: Removed unused local state variables
  // const [trainForm, setTrainForm] = useState({
  //   id: "",
  //   name: "",
  //   source: "",
  //   destination: "",
  //   stations: "",
  //   classes: "",
  //   coaches: "",
  // })

  // const [scheduleForm, setScheduleForm] = useState({
  //   stations: "",
  // })
  // End: Removed unused local state variables

  const getWeekMask = () => {
    return runningDays.map((day) => (day ? "1" : "0")).join("")
  }

  const getWeekMaskDecimal = () => {
    const binaryString = runningDays.map((day) => (day ? "1" : "0")).join("")
    return Number.parseInt(binaryString, 2) // Convert binary string to decimal integer
  }

  const getUsedStationCodes = (excludeIndex?: number) => {
    return stations
      .filter((_, idx) => excludeIndex === undefined || idx !== excludeIndex)
      .map((s) => s.stationCode.toUpperCase())
      .filter((code) => code !== "")
  }

  const handleStationInput = (index: number, value: string) => {
    const updatedSearch = [...stationSearch]
    updatedSearch[index] = value
    setStationSearch(updatedSearch)

    const updatedShow = [...showStationDropdown]
    updatedShow[index] = value.length > 0
    setShowStationDropdown(updatedShow)

    const updatedSelected = [...stationSelected]
    updatedSelected[index] = false
    setStationSelected(updatedSelected)

    // Get already used stations
    const usedStationCodes = getUsedStationCodes(index)

    const filtered = stationList.filter((s) => {
      const combined = `${s.station_name} (${s.station_code})`
      return (
        (s.station_name.toUpperCase().includes(value.toUpperCase()) ||
          s.station_code.toUpperCase().includes(value.toUpperCase()) ||
          combined.toUpperCase().includes(value.toUpperCase())) &&
        !usedStationCodes.includes(s.station_code.toUpperCase())
      )
    })

    setFilteredStations(filtered.map((s) => ({ stationCode: s.station_code, stationName: s.station_name })))
  }

  const handleStationBlur = (index: number) => {
    // Close dropdown first
    const updatedShow = [...showStationDropdown]
    updatedShow[index] = false
    setShowStationDropdown(updatedShow)

    // If stationSelected[index] is false, it means user typed but didn't select from dropdown
    if (!stationSelected[index]) {
      const updatedSearch = [...stationSearch]
      updatedSearch[index] = ""
      setStationSearch(updatedSearch)

      const updatedStations = [...stations]
      updatedStations[index] = {
        stationCode: "",
        stationName: "",
        arrivalTime: updatedStations[index]?.arrivalTime || "",
        departureTime: updatedStations[index]?.departureTime || "",
        distanceFromSource: updatedStations[index]?.distanceFromSource || 0,
        order: index + 1,
        day: updatedStations[index]?.day || 1,
      }
      setStations(updatedStations)
    }
  }

  const selectStation = (index: number, station: { stationCode: string; stationName: string }) => {
    const usedStationCodes = getUsedStationCodes(index)
    if (usedStationCodes.includes(station.stationCode.toUpperCase())) {
      toast({
        title: "Duplicate Station",
        description: "This station has already been added to the route.",
        variant: "destructive",
      })

      // Clear the fields and search input for this index
      const updatedStations = [...stations]
      updatedStations[index] = {
        stationCode: "",
        stationName: "",
        arrivalTime: updatedStations[index]?.arrivalTime || "",
        departureTime: updatedStations[index]?.departureTime || "",
        distanceFromSource: updatedStations[index]?.distanceFromSource || 0,
        order: index + 1,
        day: updatedStations[index]?.day || 1,
      }
      setStations(updatedStations)

      const updatedSearch = [...stationSearch]
      updatedSearch[index] = ""
      setStationSearch(updatedSearch)

      const updatedShow = [...showStationDropdown]
      updatedShow[index] = false
      setShowStationDropdown(updatedShow)

      const updatedSelected = [...stationSelected]
      updatedSelected[index] = false
      setStationSelected(updatedSelected)

      return
    }

    const newStations = [...stations]
    newStations[index] = {
      stationCode: station.stationCode,
      stationName: station.stationName,
      arrivalTime: newStations[index]?.arrivalTime || "",
      departureTime: newStations[index]?.departureTime || "",
      distanceFromSource: newStations[index]?.distanceFromSource || 0,
      order: index + 1,
      day: newStations[index]?.day || 1,
    }
    setStations(newStations)

    // Update search value to show "Name (Code)" format
    const updatedSearch = [...stationSearch]
    updatedSearch[index] = `${station.stationName} (${station.stationCode})`
    setStationSearch(updatedSearch)

    const updatedSelected = [...stationSelected]
    updatedSelected[index] = true
    setStationSelected(updatedSelected)

    // Close dropdown
    const updatedShow = [...showStationDropdown]
    updatedShow[index] = false
    setShowStationDropdown(updatedShow)

    setFilteredStations([]) // Clear filtered stations after selection
  }

  const handleSubmitTrain = async () => {
    const stationSchedule = stations.map((station, index) => ({
      stationCode: station.stationCode,
      stationName: station.stationName,
      arrivalTime: index === 0 ? "" : station.arrivalTime,
      departureTime: index === stations.length - 1 ? "" : station.departureTime,
      distanceFromSource: station.distanceFromSource,
      order: station.order,
      day: station.day,
    }))

    const trainData = {
      trainId: trainId, // Use new state variables
      trainName: trainName, // Use new state variables
      weekMask: getWeekMaskDecimal(), // Send as decimal integer instead of binary string
      scheduleType: scheduleType,
      scheduleDates: scheduleType === "once" ? scheduleDatesISO[0] || "" : "", // Send single date string instead of array
      classes: Object.entries(classesInfo)
        .filter(([_, info]) => info.selected)
        .map(([className, info]) => ({
          className: className,
          coaches: info.coaches,
        })),
      stations: stationSchedule,
    }

    try {
      // Assuming trainAPI.addTrain is an async function that handles the POST request
      // and returns an object with a 'success' boolean and an optional 'message' string.
      const response = await trainAPI.addTrain(trainData)

      if (response.success) {
        toast({
          title: "Success",
          description: response.message || "Train added successfully!",
        })
        // Reset form
        resetForm() // Call the reset function
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to add train",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      // Catch network errors or errors thrown by trainAPI.addTrain
      toast({
        title: "Error",
        description: error.message || "An unexpected error occurred while adding the train.",
        variant: "destructive",
      })
    }
  }

  const isStep1Valid = () => {
    return (
      trainId.trim() !== "" &&
      trainName.trim() !== "" &&
      (scheduleType === "always" || (scheduleType === "once" && selectedDates.length > 0))
    )
  }

  const isStep2Valid = () => {
    if (scheduleType === "always") {
      return runningDays.some((day) => day === true)
    }
    // For "once" schedule, running days should be auto-set from the selected date
    return true
  }

  const isStep3Valid = () => {
    const selectedClasses = Object.values(classesInfo).filter((c) => c.selected)
    return selectedClasses.length > 0 && selectedClasses.every((c) => c.coaches > 0)
  }

  const isStep4Valid = () => {
    if (numStations < 2) return false
    return stations.every(
      (s) =>
        s.stationCode.trim() !== "" &&
        s.stationName.trim() !== "" &&
        (s.arrivalTime.trim() !== "" || s.order === 1) && // Allow empty for first station arrival
        (s.departureTime.trim() !== "" || s.order === numStations) && // Allow empty for last station departure
        s.distanceFromSource >= 0 &&
        s.day >= 1, // Added validation for day
    )
  }

  const validateTimeInput = (value: string): string => {
    // Remove non-digit characters
    const digits = value.replace(/\D/g, "")

    if (digits.length === 0) return ""
    if (digits.length <= 2) {
      const hours = Number.parseInt(digits)
      if (hours > 23) return "23"
      return digits
    }

    // Format as HH:MM
    const hours = Number.parseInt(digits.substring(0, 2))
    const minutes = Number.parseInt(digits.substring(2, 4))

    const validHours = Math.min(hours, 23)
    const validMinutes = Math.min(minutes, 59)

    return `${validHours.toString().padStart(2, "0")}:${validMinutes.toString().padStart(2, "0")}`
  }

  const handleStationCodeBlur = (index: number) => {
    const updatedShow = [...showStationDropdown]
    updatedShow[index] = false
    setShowStationDropdown(updatedShow)

    // Check if entered value matches any station
    const match = stationList.find((s) => s.station_code.toUpperCase() === stationSearch[index]?.toUpperCase())

    if (!match) {
      // Clear the field if no valid match
      const updatedStations = [...stations]
      updatedStations[index].stationCode = ""
      updatedStations[index].stationName = ""
      setStations(updatedStations)

      const updatedSearch = [...stationSearch] // Use stationSearch directly
      updatedSearch[index] = ""
      setStationSearch(updatedSearch) // Use the correct state setter

      const updatedSelected = [...stationSelected]
      updatedSelected[index] = false
      setStationSelected(updatedSelected)
    } else {
      // If a match is found, update the station name and code
      selectStation(index, { stationCode: match.station_code, stationName: match.station_name })
    }
  }

  const handleStationNameBlur = (index: number) => {
    const updatedShow = [...showStationDropdown]
    updatedShow[index] = false
    setShowStationDropdown(updatedShow)

    // Check if entered value matches any station
    const match = stationList.find((s) => s.station_name.toUpperCase() === stationSearch[index]?.toUpperCase())

    if (!match) {
      // Clear the field if no valid match
      const updatedStations = [...stations]
      updatedStations[index].stationCode = ""
      updatedStations[index].stationName = ""
      setStations(updatedStations)

      const updatedSearch = [...stationSearch] // Use stationSearch directly
      updatedSearch[index] = ""
      setStationSearch(updatedSearch) // Use the correct state setter

      const updatedSelected = [...stationSelected]
      updatedSelected[index] = false
      setStationSelected(updatedSelected)
    } else {
      // If a match is found, update the station name and code
      selectStation(index, { stationCode: match.station_code, stationName: match.station_name })
    }
  }

  const getFilteredStationsByCode = (code: string) => {
    const usedStationCodes = getUsedStationCodes()
    return stationList
      .filter(
        (s) =>
          s.station_code.toUpperCase().includes(code.toUpperCase()) &&
          !usedStationCodes.includes(s.station_code.toUpperCase()),
      )
      .map((s) => ({ stationCode: s.station_code, stationName: s.station_name }))
  }

  const getFilteredStationsByName = (name: string) => {
    const usedStationCodes = getUsedStationCodes()
    return stationList
      .filter(
        (s) =>
          s.station_name.toUpperCase().includes(name.toUpperCase()) &&
          !usedStationCodes.includes(s.station_code.toUpperCase()),
      )
      .map((s) => ({ stationCode: s.station_code, stationName: s.station_name }))
  }

  const handleTimeInput = (index: number, field: "arrivalTime" | "departureTime", value: string) => {
    // Allow only digits and colon, and limit to HH:MM format
    const cleaned = value.replace(/[^\d:]/g, "")
    const updatedStations = [...stations]
    // Ensure that time inputs for the first station arrival and last station departure are not editable
    if ((field === "arrivalTime" && index === 0) || (field === "departureTime" && index === stations.length - 1)) {
      return
    }
    updatedStations[index] = { ...updatedStations[index], [field]: cleaned }
    setStations(updatedStations)
  }

  const validateAndFormatTime = (index: number, field: "arrivalTime" | "departureTime") => {
    // Skip validation/formatting for first station arrival and last station departure
    if (field === "arrivalTime" && index === 0) return
    if (field === "departureTime" && index === stations.length - 1) return

    const updatedStations = [...stations]
    const timeValue = updatedStations[index][field]

    if (!timeValue || timeValue.trim() === "") {
      updatedStations[index][field] = ""
      setStations(updatedStations)
      return
    }

    // Remove any non-digit characters for validation
    const digits = timeValue.replace(/\D/g, "")

    if (digits.length === 3) {
      // Format H:MM (e.g., "936" -> "09:36")
      const hours = Number.parseInt(digits[0])
      const minutes = Number.parseInt(digits.substring(1))
      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        updatedStations[index][field] = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`
      } else {
        toast({
          title: "Invalid Time",
          description: "Please enter a valid time in HH:MM format (00:00 to 23:59)",
          variant: "destructive",
        })
        updatedStations[index][field] = ""
      }
    } else if (digits.length === 4) {
      // Format HH:MM (e.g., "1236" -> "12:36")
      const hours = Number.parseInt(digits.substring(0, 2))
      const minutes = Number.parseInt(digits.substring(2))
      if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
        updatedStations[index][field] = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`
      } else {
        toast({
          title: "Invalid Time",
          description: "Please enter a valid time in HH:MM format (00:00 to 23:59)",
          variant: "destructive",
        })
        updatedStations[index][field] = ""
      }
    } else if (timeValue.includes(":")) {
      // Already formatted, validate it
      const parts = timeValue.split(":")
      if (parts.length === 2) {
        const hours = Number.parseInt(parts[0])
        const minutes = Number.parseInt(parts[1])
        if (hours >= 0 && hours <= 23 && minutes >= 0 && minutes <= 59) {
          updatedStations[index][field] = `${hours.toString().padStart(2, "0")}:${minutes.toString().padStart(2, "0")}`
        } else {
          toast({
            title: "Invalid Time",
            description: "Please enter a valid time in HH:MM format (00:00 to 23:59)",
            variant: "destructive",
          })
          updatedStations[index][field] = ""
        }
      } else {
        toast({
          title: "Invalid Time",
          description: "Please enter a valid time in HH:MM format (00:00 to 23:59)",
          variant: "destructive",
        })
        updatedStations[index][field] = ""
      }
    } else {
      toast({
        title: "Invalid Time",
        description: "Please enter a valid time in HH:MM format (00:00 to 23:59)",
        variant: "destructive",
      })
      updatedStations[index][field] = ""
    }

    setStations(updatedStations)
  }

  const resetForm = () => {
    setAddTrainStep(1)
    setTrainId("")
    setTrainName("")
    setRunningDays(Array(7).fill(false))
    setScheduleType("always")
    setSelectedDates([])
    setScheduleDatesISO([])
    setClassesInfo({
      TIER_1_AC: { selected: false, coaches: 0 },
      TIER_2_AC: { selected: false, coaches: 0 },
      TIER_3_AC: { selected: false, coaches: 0 },
      SLEEPER: { selected: false, coaches: 0 },
      SECOND_SITTING: { selected: false, coaches: 0 },
      CHAIR_CAR: { selected: false, coaches: 0 },
      EXECUTIVE_CHAIR_CAR: { selected: false, coaches: 0 },
    })
    setNumStations(0)
    setStations([])
    setStationList(STATIONS) // Reset to local data
    setFilteredStations(
      STATIONS.map((s) => ({
        stationCode: s.station_code,
        stationName: s.station_name,
      })),
    )
    setStationSearch([])
    setShowStationDropdown([])
    setStationSelected([])
  }

  const [existingTrains, setExistingTrains] = useState<any[]>([])
  const [loadingTrains, setLoadingTrains] = useState(false)
  const [selectedTrainSchedule, setSelectedTrainSchedule] = useState<any>(null)
  const [showScheduleModal, setShowScheduleModal] = useState(false)
  const USE_DUMMY_TRAINS = false // Set to false to use real API

  

  const convertWeekMaskToRunningDays = (weekMask: number) => {
    // Ensure weekMask is a valid number, default to 0 if not
    const validWeekMask = typeof weekMask === "number" ? weekMask : 0
    // Pad to 7 bits to represent 7 days, then convert to array of booleans
    const binaryString = validWeekMask.toString(2).padStart(7, "0")
    return binaryString.split("").map((bit) => bit === "1")
  }

  const getRunningDaysText = (weekMask: number) => {
    const days = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"]
    const runningDays = convertWeekMaskToRunningDays(weekMask)
    // Filter days where the corresponding bit is '1' and join them
    return days.filter((_, idx) => runningDays[idx]).join(", ")
  }

  const fetchExistingTrains = async () => {
    setLoadingTrains(true)
    try {
      if (USE_DUMMY_TRAINS) {
        setExistingTrains(dummyExistingTrains)
      } else {
        const response = await trainAPI.getExistingTrains()
        if (response.success) {
          setExistingTrains(response.data)
        } else {
          toast({
            title: "Error",
            description: response.message || "Failed to fetch trains",
            variant: "destructive",
          })
        }
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch trains",
        variant: "destructive",
      })
    } finally {
      setLoadingTrains(false)
    }
  }

  const handleViewTrain = (train: any) => {
    setSelectedTrainSchedule(train)
    setShowScheduleModal(true)
  }

  const fetchProfileData = async () => {
    if (USE_DUMMY_PROFILE) {
      setProfileData({
        name: "John Administrator",
        email: "admin@railyatra.com",
        phone: "+91 9876543210",
      })
      return
    }

    setLoadingProfile(true)
    try {
      const response = await userAPI.getProfile()
      if (response.ok && response.data) {
        setProfileData({
          name: response.data.name,
          email: response.data.username, // Backend uses username for email
          phone: response.data.phone,
        })
      } else {
        toast({
          title: "Error",
          description: response.message || "Failed to fetch profile information",
          variant: "destructive",
        })
      }
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to fetch profile information",
        variant: "destructive",
      })
    } finally {
      setLoadingProfile(false)
    }
  }

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-6">
            {/* 5 Metric Cards */}
            <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-4">
              <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex flex-col gap-2">
                  <div
                    className="p-3 rounded-xl w-fit"
                    style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
                  >
                    <Train className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-[#778481] font-medium">Total Active Trains</p>
                  <p className="text-2xl font-bold text-[#0f1620]">156</p>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex flex-col gap-2">
                  <div
                    className="p-3 rounded-xl w-fit"
                    style={{ background: "linear-gradient(135deg, #85443e, #de6a40)" }}
                  >
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-[#778481] font-medium">Total Transactions This Month</p>
                  <p className="text-2xl font-bold text-[#0f1620]">8,456</p>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex flex-col gap-2">
                  <div
                    className="p-3 rounded-xl w-fit"
                    style={{ background: "linear-gradient(135deg, #b2a992, #778481)" }}
                  >
                    <IndianRupee className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-[#778481] font-medium">Total Revenue (Today)</p>
                  <p className="text-2xl font-bold text-[#0f1620]">₹2.4L</p>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-red-300 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex flex-col gap-2">
                  <div className="p-3 rounded-xl w-fit bg-gradient-to-br from-red-500 to-red-600">
                    <XCircle className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-[#778481] font-medium">Pending Refunds</p>
                  <p className="text-2xl font-bold text-[#0f1620]">124</p>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-[#778481]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex flex-col gap-2">
                  <div
                    className="p-3 rounded-xl w-fit"
                    style={{ background: "linear-gradient(135deg, #778481, #867d71)" }}
                  >
                    <IndianRupee className="w-6 h-6 text-white" />
                  </div>
                  <p className="text-xs text-[#778481] font-medium">Total Revenue (Month)</p>
                  <p className="text-2xl font-bold text-[#0f1620]">₹24.5L</p>
                </div>
              </Card>
            </div>

            {/* Recent Train Updates Table */}
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-lg font-bold text-[#0f1620] mb-4">Recent Train Updates</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr
                      className="border-b-2 border-[#edcda2]"
                      style={{
                        background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.2))",
                      }}
                    >
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Train ID</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Action</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Updated By</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { trainId: "12345", action: "Schedule Updated", updatedBy: "Staff Kumar", date: "2024-01-15" },
                      { trainId: "12346", action: "Fare Revised", updatedBy: "Staff Kumar", date: "2024-01-14" },
                      { trainId: "12347", action: "New Train Added", updatedBy: "Staff Kumar", date: "2024-01-13" },
                      { trainId: "12348", action: "Train Cancelled", updatedBy: "Admin Manager", date: "2024-01-12" },
                    ].map((update, idx) => (
                      <tr key={idx} className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20 transition-colors">
                        <td className="py-3 px-4 text-sm font-semibold text-[#0f1620]">{update.trainId}</td>
                        <td className="py-3 px-4 text-sm text-[#1e2c3f]">{update.action}</td>
                        <td className="py-3 px-4 text-sm text-[#778481]">{update.updatedBy}</td>
                        <td className="py-3 px-4 text-sm text-[#778481]">{update.date}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>

            {/* Recent Notifications */}
            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl">
              <h3 className="text-lg font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#de6a40]" />
                Recent Notifications
              </h3>
              <div className="space-y-3">
                {[
                  { title: "Train 12345 Schedule Changed", sender: "System", time: "2 hours ago" },
                  { title: "New Train Added to Network", sender: "Railway Staff", time: "5 hours ago" },
                  { title: "Maintenance Update for Route A", sender: "System", time: "1 day ago" },
                  { title: "Revenue Milestone Achieved", sender: "System", time: "2 days ago" },
                ].map((notif, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 bg-[#edcda2]/20 rounded-lg border border-[#de6a40]/20"
                  >
                    <Bell className="w-4 h-4 text-[#de6a40] mt-1" />
                    <div className="flex-1">
                      <p className="font-semibold text-[#0f1620] text-sm">{notif.title}</p>
                      <p className="text-xs text-[#778481]">
                        {notif.sender} • {notif.time}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )

      case "train-management":
        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Plus className="w-6 h-6 text-[#de6a40]" />
                Add New Train - Step {addTrainStep} of 5
              </h3>

              {addTrainStep === 1 && (
                <div className="space-y-4">
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#0f1620] font-semibold">Train ID *</Label>
                      <Input
                        placeholder="Enter Train ID"
                        className="border-[#de6a40]/30"
                        value={trainId}
                        onChange={(e) => setTrainId(e.target.value)}
                      />
                    </div>
                    <div>
                      <Label className="text-[#0f1620] font-semibold">Train Name *</Label>
                      <Input
                        placeholder="Enter Train Name"
                        className="border-[#de6a40]/30"
                        value={trainName}
                        onChange={(e) => setTrainName(e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="text-[#0f1620] font-semibold">Schedule Type *</Label>
                    <div className="flex gap-4 mt-2">
                      <Button
                        type="button"
                        variant="outline"
                        className={`border-[#de6a40]/30 ${
                          scheduleType === "always" ? "bg-[#de6a40] text-white" : "bg-transparent hover:bg-[#de6a40]/20"
                        }`}
                        onClick={() => {
                          setScheduleType("always")
                          // Clear selected dates when switching to "always"
                          setSelectedDates([])
                          setScheduleDatesISO([])
                        }}
                      >
                        Schedule Always (Normal Train)
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        className={`border-[#de6a40]/30 ${
                          scheduleType === "once" ? "bg-[#de6a40] text-white" : "bg-transparent hover:bg-[#de6a40]/20"
                        }`}
                        onClick={() => setScheduleType("once")}
                      >
                        Schedule Once (Special Train)
                      </Button>
                    </div>
                  </div>

                  {scheduleType === "once" && (
                    <div>
                      <Label className="text-[#0f1620] font-semibold mb-2 block">Select Date *</Label>
                      <Calendar
                        mode="single"
                        selected={selectedDates[0]}
                        onSelect={(date) => {
                          if (date) {
                            setSelectedDates([date])
                            setScheduleDatesISO([date.toISOString().split("T")[0]])
                            const dayOfWeek = date.getDay()
                            const adjustedDay = dayOfWeek === 0 ? 6 : dayOfWeek - 1 // Convert JS day (0-6, Sun-Sat) to our format (0-6, Mon-Sun)
                            const newRunningDays = Array(7).fill(false)
                            newRunningDays[adjustedDay] = true
                            setRunningDays(newRunningDays)
                          } else {
                            setSelectedDates([])
                            setScheduleDatesISO([])
                          }
                        }}
                        disabled={(date) => date < new Date(new Date().setHours(0, 0, 0, 0))}
                        className="border border-[#de6a40]/30 rounded p-2"
                      />
                      <p className="text-sm text-gray-600 mt-2">
                        Selected Date:{" "}
                        {selectedDates.length > 0 ? selectedDates[0].toLocaleDateString() : "No date selected"}
                      </p>
                    </div>
                  )}

                  <Button
                    onClick={() => setAddTrainStep(2)}
                    className="mt-4 text-white font-semibold"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    disabled={!isStep1Valid()}
                  >
                    Next: Running Days
                  </Button>
                  {!isStep1Valid() && <p className="text-sm text-red-600 mt-2">* Please fill all required fields</p>}
                </div>
              )}

              {addTrainStep === 2 && (
                <div className="space-y-4">
                  {scheduleType === "always" && (
                    <div>
                      <Label className="text-[#0f1620] font-semibold mb-2 block">Running Days *</Label>
                      <div className="flex gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
                          <Button
                            key={day}
                            type="button"
                            variant="outline"
                            size="sm"
                            className={`border-[#de6a40]/30 ${
                              runningDays[index] ? "bg-[#de6a40] text-white" : "bg-transparent hover:bg-[#de6a40]/20"
                            }`}
                            onClick={() => {
                              const newDays = [...runningDays]
                              newDays[index] = !newDays[index]
                              setRunningDays(newDays)
                            }}
                          >
                            {day}
                          </Button>
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">Week Mask: {getWeekMask()}</p>
                    </div>
                  )}

                  {scheduleType === "once" && (
                    <div>
                      <Label className="text-[#0f1620] font-semibold mb-2 block">
                        Running Days (Auto-set from selected date)
                      </Label>
                      <div className="flex gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day, index) => (
                          <Button
                            key={day}
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled
                            className={`border-[#de6a40]/30 cursor-not-allowed ${
                              runningDays[index] ? "bg-[#de6a40] text-white" : "bg-transparent"
                            }`}
                          >
                            {day}
                          </Button>
                        ))}
                      </div>
                      <p className="text-sm text-gray-600 mt-2">Week Mask: {getWeekMask()}</p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button onClick={() => setAddTrainStep(1)} variant="outline" className="border-[#de6a40]/30">
                      Back
                    </Button>
                    <Button
                      onClick={() => setAddTrainStep(3)}
                      className="text-white font-semibold"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                      disabled={!isStep2Valid()}
                    >
                      Next: Class & Coaches
                    </Button>
                  </div>
                  {!isStep2Valid() && (
                    <p className="text-sm text-red-600 mt-2">* Please select at least one running day</p>
                  )}
                </div>
              )}

              {addTrainStep === 3 && (
                <div className="space-y-4">
                  <Label className="text-[#0f1620] font-semibold">Select Classes & Number of Coaches *</Label>
                  {Object.entries(classesInfo).map(([className, info]) => (
                    <div key={className} className="flex items-center gap-4">
                      <div className="flex items-center gap-2 w-48">
                        <input
                          type="checkbox"
                          checked={info.selected}
                          onChange={(e) =>
                            setClassesInfo({
                              ...classesInfo,
                              [className]: { ...info, selected: e.target.checked },
                            })
                          }
                          className="w-4 h-4"
                        />
                        <Label className="text-sm">{className}</Label>
                      </div>
                      {info.selected && (
                        <Input
                          type="number"
                          min="1"
                          placeholder="Number of coaches"
                          className="w-40 border-[#de6a40]/30"
                          value={info.coaches || ""}
                          onChange={(e) =>
                            setClassesInfo({
                              ...classesInfo,
                              [className]: { ...info, coaches: Number.parseInt(e.target.value) || 0 },
                            })
                          }
                        />
                      )}
                    </div>
                  ))}

                  <div className="flex gap-2">
                    <Button onClick={() => setAddTrainStep(2)} variant="outline" className="border-[#de6a40]/30">
                      Back
                    </Button>
                    <Button
                      onClick={() => setAddTrainStep(4)}
                      className="text-white font-semibold"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                      disabled={!isStep3Valid()}
                    >
                      Next: Station Details
                    </Button>
                  </div>
                  {!isStep3Valid() && (
                    <p className="text-sm text-red-600 mt-2">
                      * Please select at least one class and specify number of coaches
                    </p>
                  )}
                </div>
              )}

              {addTrainStep === 4 && (
                <div className="space-y-4">
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Number of Stations *</Label>
                    <Input
                      type="number"
                      min="2"
                      value={numStations || ""}
                      onChange={(e) => {
                        const num = Number.parseInt(e.target.value) || 0
                        setNumStations(num)
                        // Initialize stations array with basic structure
                        const newStations = Array.from({ length: num }, (_, i) => ({
                          stationCode: "",
                          stationName: "",
                          arrivalTime: "",
                          departureTime: "",
                          distanceFromSource: 0,
                          order: i + 1,
                          day: 1, // Initialize day to 1 (minimum value)
                        }))
                        setStations(newStations)
                        setStationSearch(new Array(num).fill(""))
                        setShowStationDropdown(new Array(num).fill(false))
                        setStationSelected(Array(num).fill(false)) // Reset stationSelected state
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "-" || e.key === "e" || e.key === "E") {
                          e.preventDefault()
                        }
                      }}
                    />
                  </div>

                  {numStations > 0 && (
                    <div className="border rounded-lg overflow-hidden">
                      <div className="max-h-96 overflow-y-auto">
                        <table className="w-full">
                          <thead className="bg-muted sticky top-0 z-10">
                            <tr>
                              <th className="p-3 text-left">Order*</th>
                              <th className="p-3 text-left">Station Name (Code)*</th>
                              <th className="p-3 text-left">Arrival Time* (HH:MM)</th>
                              <th className="p-3 text-left">Departure Time* (HH:MM)</th>
                              <th className="p-3 text-left">Distance (km)*</th>
                              <th className="p-3 text-left">Day*</th>
                            </tr>
                          </thead>
                          <tbody>
                            {stations.map((s, i) => (
                              <tr key={i} className="border-t border-border hover:bg-muted/30">
                                <td className="p-3">
                                  <Input type="number" value={s.order} disabled className="w-20 bg-muted" />
                                </td>
                                <td className="p-3 relative">
                                  <Input
                                    placeholder="Type station name or code"
                                    value={stationSearch[i] || ""}
                                    onChange={(e) => handleStationInput(i, e.target.value)}
                                    onBlur={() => handleStationBlur(i)}
                                    className={!s.stationCode || !s.stationName ? "border-red-300" : ""}
                                  />
                                  {showStationDropdown[i] && filteredStations.length > 0 && (
                                    <div className="absolute z-20 w-full mt-1 bg-background border rounded-md shadow-lg max-h-48 overflow-y-auto">
                                      {filteredStations.map((station) => (
                                        <div
                                          key={station.stationCode} // Using stationCode as key
                                          className="p-2 hover:bg-muted cursor-pointer"
                                          onMouseDown={(e) => {
                                            e.preventDefault() // Prevent input blur
                                            selectStation(i, station)
                                          }}
                                        >
                                          <div className="font-medium">
                                            {station.stationName} ({station.stationCode})
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                  {showStationDropdown[i] && filteredStations.length === 0 && stationSearch[i] && (
                                    <div className="absolute z-20 w-full mt-1 bg-background border rounded-md shadow-lg">
                                      <div className="p-2 text-sm text-muted-foreground">No stations found</div>
                                    </div>
                                  )}
                                </td>
                                <td className="p-3">
                                  <Input
                                    placeholder="--:--"
                                    value={i === 0 ? "--:--" : s.arrivalTime}
                                    onChange={(e) => handleTimeInput(i, "arrivalTime", e.target.value)}
                                    onBlur={() => validateAndFormatTime(i, "arrivalTime")}
                                    maxLength={5}
                                    disabled={i === 0}
                                    className={i > 0 && !s.arrivalTime ? "border-red-300" : ""}
                                  />
                                </td>
                                <td className="p-3">
                                  <Input
                                    placeholder="--:--"
                                    value={i === stations.length - 1 ? "--:--" : s.departureTime}
                                    onChange={(e) => handleTimeInput(i, "departureTime", e.target.value)}
                                    onBlur={() => validateAndFormatTime(i, "departureTime")}
                                    maxLength={5}
                                    disabled={i === stations.length - 1}
                                    className={i < stations.length - 1 && !s.departureTime ? "border-red-300" : ""}
                                  />
                                </td>
                                <td className="p-3">
                                  <Input
                                    type="number"
                                    placeholder="0"
                                    value={s.distanceFromSource || ""}
                                    onChange={(e) => {
                                      const updated = [...stations]
                                      updated[i].distanceFromSource = Number.parseFloat(e.target.value) || 0
                                      setStations(updated)
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "-" || e.key === "e" || e.key === "E") {
                                        e.preventDefault()
                                      }
                                    }}
                                    className={s.distanceFromSource < 0 ? "border-red-300" : ""}
                                  />
                                </td>
                                <td className="p-3">
                                  <Input
                                    type="number"
                                    min="1"
                                    placeholder="1"
                                    value={s.day || ""}
                                    onChange={(e) => {
                                      const value = Number.parseInt(e.target.value)
                                      if (value >= 1 || e.target.value === "") {
                                        const updated = [...stations]
                                        updated[i].day = value || 1
                                        setStations(updated)
                                      }
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === "-" || e.key === "e" || e.key === "E" || e.key === ".") {
                                        e.preventDefault()
                                      }
                                    }}
                                    className={!s.day || s.day < 1 ? "border-red-300 w-20" : "w-20"}
                                  />
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <Button onClick={() => setAddTrainStep(3)} variant="outline" className="border-[#de6a40]/30">
                      Back
                    </Button>
                    <Button
                      onClick={() => setAddTrainStep(5)}
                      className="text-white font-semibold"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                      disabled={!isStep4Valid()}
                    >
                      Next: Review & Submit
                    </Button>
                  </div>
                  {!isStep4Valid() && (
                    <p className="text-sm text-red-600 mt-2">
                      * Please enter at least 2 stations and fill all required fields including Day (must be 1 or
                      greater)
                    </p>
                  )}
                </div>
              )}

              {addTrainStep === 5 && (
                <div className="space-y-4">
                  <h4 className="font-bold text-lg text-[#0f1620]">Review Train Details</h4>

                  <div className="space-y-3 bg-gray-50 p-4 rounded border border-[#de6a40]/20">
                    <div className="grid sm:grid-cols-2 gap-x-4 gap-y-2">
                      <div>
                        <span className="font-semibold">Train ID:</span> {trainId} {/* Use new state variable */}
                      </div>
                      <div>
                        <span className="font-semibold">Train Name:</span> {trainName} {/* Use new state variable */}
                      </div>
                      <div>
                        <span className="font-semibold">Running Days:</span> {getWeekMask()} (
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
                          .filter((_, i) => runningDays[i]) // Use new state variable
                          .join(", ")}
                        )
                      </div>
                      <div>
                        <span className="font-semibold">Schedule Type:</span>{" "}
                        {scheduleType === "always" ? "Always" : "Once"}
                        {scheduleType === "once" && selectedDates.length > 0 && (
                          <span> ({selectedDates.map((d) => d.toLocaleDateString()).join(", ")})</span>
                        )}
                      </div>
                    </div>
                    <div>
                      <span className="font-semibold">Classes:</span>
                      <ul className="list-disc list-inside ml-4">
                        {Object.entries(classesInfo)
                          .filter(([_, info]) => info.selected)
                          .map(([className, info]) => (
                            <li key={className}>
                              {className} - {info.coaches} coaches
                            </li>
                          ))}
                      </ul>
                    </div>
                    <div>
                      <span className="font-semibold">Stations ({stations.length}):</span>
                      <div className="mt-2 space-y-1 text-sm">
                        {stations.map((s, i) => (
                          <div key={i} className="flex justify-between items-start border-b border-gray-200 pb-1">
                            <div className="flex-1">
                              <span className="font-medium">{s.order}.</span> {s.stationName} ({s.stationCode})
                            </div>
                            <div className="text-right ml-4">
                              <div>
                                {i === 0 ? (
                                  <span className="text-gray-500">Arrival: --:--</span>
                                ) : (
                                  <span>Arrival: {s.arrivalTime || "--:--"}</span>
                                )}
                              </div>
                              <div>
                                {i === stations.length - 1 ? (
                                  <span className="text-gray-500">Departure: --:--</span>
                                ) : (
                                  <span>Departure: {s.departureTime || "--:--"}</span>
                                )}
                              </div>
                              <div className="text-gray-600">{s.distanceFromSource}km from source</div>
                              <div className="text-gray-600">Day {s.day}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button onClick={() => setAddTrainStep(4)} variant="outline" className="border-[#de6a40]/30">
                      Back
                    </Button>
                    <Button
                      onClick={handleSubmitTrain}
                      className="text-white font-semibold"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Submit Train
                    </Button>
                  </div>
                </div>
              )}
            </Card>

            <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-bold text-[#0f1620]">View Existing Trains</h3>
                <Button onClick={fetchExistingTrains} className="bg-[#de6a40] text-white hover:bg-[#de6a40]/90">
                  Refresh Trains
                </Button>
              </div>
              {loadingTrains ? (
                <div className="text-center py-8">
                  <p className="text-[#0f1620]">Loading trains...</p>
                </div>
              ) : existingTrains.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-[#666]">No trains found</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr
                        className="border-b-2 border-[#edcda2]"
                        style={{
                          background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.2))",
                        }}
                      >
                        <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Train ID</th>
                        <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Train Name</th>
                        <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Train Schedule</th>
                      </tr>
                    </thead>
                    <tbody>
                      {existingTrains.map((train) => (
                        <tr
                          key={train.trainId}
                          className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20 transition-colors"
                        >
                          <td className="py-3 px-4 text-sm font-semibold text-[#0f1620]">{train.trainId}</td>
                          <td className="py-3 px-4 text-sm text-[#1e2c3f]">{train.trainName}</td>
                          <td className="py-3 px-4">
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-[#de6a40] text-[#de6a40] hover:bg-[#de6a40]/10 bg-transparent"
                              onClick={() => handleViewTrain(train)}
                            >
                              <Eye className="w-4 h-4 mr-2" />
                              View
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>
        )

      case "schedule-fare":
        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Edit className="w-6 h-6 text-[#de6a40]" />
                Update Schedule & Fare
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-[#0f1620] font-semibold">Select Train ID</Label>
                  <Input
                    placeholder="Enter Train ID to update"
                    className="border-[#de6a40]/30"
                    value={selectedTrain}
                    onChange={(e) => setSelectedTrain(e.target.value)}
                  />
                </div>
                <Button
                  variant="outline"
                  className="border-[#de6a40] text-[#de6a40] hover:bg-[#de6a40] hover:text-white bg-transparent"
                >
                  Load Train Details
                </Button>
              </div>

              <div className="mt-6 space-y-6">
                <div>
                  <h4 className="font-bold text-[#0f1620] mb-3">Schedule Details</h4>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-[#0f1620] font-semibold">Stations & Times</Label>
                      <Textarea
                        placeholder="Station-Arrival-Departure (one per line)"
                        className="border-[#de6a40]/30"
                        rows={4}
                        value={scheduleForm.stations}
                        onChange={(e) => setScheduleForm({ ...scheduleForm, stations: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label className="text-[#0f1620] font-semibold">Running Days</Label>
                      <div className="flex gap-2 mt-2 flex-wrap">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                          <Button key={day} variant="outline" size="sm" className="border-[#de6a40]/30 bg-transparent">
                            {day}
                          </Button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <Button
                    className="mt-4 text-white font-semibold"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                  >
                    Update Schedule
                  </Button>
                </div>

                <div>
                  <h4 className="font-bold text-[#0f1620] mb-3">Fare Details</h4>
                  <div className="overflow-x-auto">
                    <table className="w-full border border-[#edcda2]">
                      <thead>
                        <tr className="bg-[#edcda2]/30">
                          <th className="text-left py-2 px-4 text-sm font-bold text-[#0f1620] border-b border-[#edcda2]">
                            Class
                          </th>
                          <th className="text-left py-2 px-4 text-sm font-bold text-[#0f1620] border-b border-[#edcda2]">
                            Fare per KM (₹)
                          </th>
                          <th className="text-left py-2 px-4 text-sm font-bold text-[#0f1620] border-b border-[#edcda2]">
                            Base Fare (₹)
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {["1AC", "2AC", "3AC", "SL"].map((cls) => (
                          <tr key={cls} className="border-b border-[#edcda2]/50">
                            <td className="py-2 px-4 text-sm font-semibold text-[#0f1620]">{cls}</td>
                            <td className="py-2 px-4">
                              <Input
                                type="number"
                                placeholder="0.00"
                                defaultValue=""
                                className="w-24 border-[#de6a40]/30"
                              />
                            </td>
                            <td className="py-2 px-4">
                              <Input
                                type="number"
                                placeholder="0.00"
                                defaultValue=""
                                className="w-24 border-[#de6a40]/30"
                              />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <Button
                    className="mt-4 text-white font-semibold"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                  >
                    Update Fare
                  </Button>
                </div>
              </div>
            </Card>
          </div>
        )

      case "cancel-train":
        // Add confirmation dialog for train cancellation
        const handleConfirmCancelTrain = () => {
          // Logic to actually cancel the train using API
          console.log("Cancelling train:", cancelTrainConfirmation.trainId, "on", cancelTrainConfirmation.journeyDate)
          setCancelTrainResponse({
            show: true,
            message: "Train cancelled successfully!",
            success: true,
          })
          setCancelTrainConfirmation({ show: false, trainId: "", journeyDate: "" })
        }

        const handleCloseCancelConfirmation = () => {
          setCancelTrainConfirmation({ show: false, trainId: "", journeyDate: "" })
        }

        const handleCloseCancelResponse = () => {
          setCancelTrainResponse({ show: false, message: "", success: false })
          // Optionally clear form fields or redirect
          setSelectedTrain("")
          setDateRange({ start: "", end: "" })
          setCancellationReason("")
        }
        // End of local handlers for cancellation dialog

        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-red-300 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <AlertTriangle className="w-6 h-6 text-red-600" />
                Cancel Train
              </h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Train ID</Label>
                    <Input
                      placeholder="Enter Train ID"
                      className="border-[#de6a40]/30"
                      value={selectedTrain}
                      onChange={(e) => setSelectedTrain(e.target.value)}
                    />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Journey Date</Label>
                    <Input
                      type="date"
                      className="border-[#de6a40]/30"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Cancellation Reason</Label>
                  <Textarea
                    placeholder="Enter reason for train cancellation"
                    className="border-[#de6a40]/30"
                    rows={4}
                    value={cancellationReason}
                    onChange={(e) => setCancellationReason(e.target.value)}
                  />
                </div>
                <div className="bg-red-50 border border-red-300 rounded-lg p-4">
                  <p className="text-sm text-red-800 font-semibold">
                    ⚠️ Warning: Cancelling a train will automatically cancel all associated tickets and notify all
                    passengers/agents.
                  </p>
                </div>
                <Button
                  variant="destructive"
                  className="font-semibold"
                  onClick={() => {
                    if (selectedTrain && dateRange.start) {
                      setCancelTrainConfirmation({
                        show: true,
                        trainId: selectedTrain,
                        journeyDate: dateRange.start,
                      })
                    } else {
                      toast({
                        title: "Missing Information",
                        description: "Please enter both Train ID and Journey Date",
                        variant: "destructive",
                      })
                    }
                  }}
                >
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Confirm Train Cancellation
                </Button>
              </div>
            </Card>

            {cancelTrainConfirmation.show && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <Card className="p-6 bg-white max-w-md w-full mx-4">
                  <h3 className="text-lg font-bold text-[#0f1620] mb-4">Confirm Train Cancellation</h3>
                  <p className="text-[#0f1620] mb-6">
                    Do you really want to cancel train{" "}
                    <span className="font-bold">{cancelTrainConfirmation.trainId}</span> for journey date{" "}
                    <span className="font-bold">
                      {new Date(cancelTrainConfirmation.journeyDate).toLocaleDateString()}
                    </span>
                    ?
                  </p>
                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      className="flex-1 bg-transparent"
                      onClick={() =>
                        setCancelTrainConfirmation({
                          show: false,
                          trainId: "",
                          journeyDate: "",
                        })
                      }
                    >
                      Cancel
                    </Button>
                    <Button
                      variant="destructive"
                      className="flex-1"
                      onClick={async () => {
                        try {
                          const result = await trainAPI.cancelTrain(
                            cancelTrainConfirmation.trainId,
                            cancelTrainConfirmation.journeyDate,
                            cancellationReason || "Train Cancelled",
                          )

                          setCancelTrainConfirmation({
                            show: false,
                            trainId: "",
                            journeyDate: "",
                          })

                          setCancelTrainResponse({
                            show: true,
                            message: result.message || "Train Cancelled Successfully",
                            success: result.success || true,
                          })
                        } catch (error) {
                          setCancelTrainConfirmation({
                            show: false,
                            trainId: "",
                            journeyDate: "",
                          })

                          setCancelTrainResponse({
                            show: true,
                            message: error instanceof Error ? error.message : "Train cancellation failed",
                            success: false,
                          })
                        }
                      }}
                    >
                      OK
                    </Button>
                  </div>
                </Card>
              </div>
            )}

            {cancelTrainResponse.show && (
              <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                <Card className="p-6 bg-white max-w-md w-full mx-4">
                  <h3
                    className={`text-lg font-bold mb-4 ${cancelTrainResponse.success ? "text-green-600" : "text-red-600"}`}
                  >
                    {cancelTrainResponse.success ? "Success" : "Failed"}
                  </h3>
                  <p className="text-[#0f1620] mb-6">{cancelTrainResponse.message}</p>
                  <Button
                    className="w-full"
                    onClick={() => {
                      setCancelTrainResponse({
                        show: false,
                        message: "",
                        success: false,
                      })
                      setSelectedTrain("")
                      setDateRange({ ...dateRange, start: "" })
                      setCancellationReason("")
                    }}
                  >
                    OK
                  </Button>
                </Card>
              </div>
            )}
          </div>
        )

      case "analytics":
        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <BarChart3 className="w-6 h-6 text-[#de6a40]" />
                Analytics & Reports
              </h3>
              <div className="grid md:grid-cols-2 gap-4 mb-6">
                <div>
                  <Label className="text-[#0f1620] font-semibold">Date Range</Label>
                  <div className="flex gap-2 mt-2">
                    <Input
                      type="date"
                      placeholder="Start Date"
                      className="border-[#de6a40]/30"
                      value={dateRange.start}
                      onChange={(e) => setDateRange({ ...dateRange, start: e.target.value })}
                    />
                    <Input
                      type="date"
                      placeholder="End Date"
                      className="border-[#de6a40]/30"
                      value={dateRange.end}
                      onChange={(e) => setDateRange({ ...dateRange, end: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Report Type</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {["Bookings", "Cancellations", "Revenue", "Occupancy"].map((type) => (
                      <Button
                        key={type}
                        variant="outline"
                        size="sm"
                        className={`border-[#de6a40]/30 ${
                          reportType === type.toLowerCase()
                            ? "bg-[#de6a40] text-white"
                            : "bg-transparent hover:bg-[#de6a40]/10"
                        }`}
                        onClick={() => setReportType(type.toLowerCase())}
                      >
                        {type}
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-6">
                <Card className="p-4 border-2 border-[#edcda2]">
                  <h4 className="font-bold text-[#0f1620] mb-3">Bookings vs Cancellations</h4>
                  <div className="h-48 flex items-end justify-between gap-2">
                    {[
                      { label: "Jan", bookings: 85, cancellations: 15 },
                      { label: "Feb", bookings: 90, cancellations: 10 },
                      { label: "Mar", bookings: 78, cancellations: 22 },
                      { label: "Apr", bookings: 95, cancellations: 5 },
                    ].map((data, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                        <div className="w-full flex flex-col gap-1">
                          <div
                            className="w-full rounded-t"
                            style={{
                              height: `${data.bookings}px`,
                              background: "linear-gradient(to top, #de6a40, #85443e)",
                            }}
                          />
                          <div
                            className="w-full rounded-t"
                            style={{
                              height: `${data.cancellations}px`,
                              background: "linear-gradient(to top, #ef4444, #dc2626)",
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#0f1620]">{data.label}</span>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-4 mt-3 text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded" style={{ background: "#de6a40" }} />
                      <span className="text-[#778481]">Bookings</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-red-500" />
                      <span className="text-[#778481]">Cancellations</span>
                    </div>
                  </div>
                </Card>

                <Card className="p-4 border-2 border-[#edcda2]">
                  <h4 className="font-bold text-[#0f1620] mb-3">Revenue Over Time</h4>
                  <div className="h-48 flex items-end justify-between gap-2">
                    {[
                      { month: "Jan", revenue: 65 },
                      { month: "Feb", revenue: 72 },
                      { month: "Mar", revenue: 68 },
                      { month: "Apr", revenue: 85 },
                      { month: "May", revenue: 90 },
                      { month: "Jun", revenue: 95 },
                    ].map((data, idx) => (
                      <div key={idx} className="flex-1 flex flex-col items-center gap-2 group">
                        <div className="relative w-full">
                          <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#0f1620] text-white px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity">
                            ₹{data.revenue}L
                          </div>
                          <div
                            className="w-full rounded-t transition-all cursor-pointer"
                            style={{
                              height: `${data.revenue * 1.5}px`,
                              background: "linear-gradient(to top, #b2a992, #778481)",
                            }}
                          />
                        </div>
                        <span className="text-xs font-semibold text-[#0f1620]">{data.month}</span>
                      </div>
                    ))}
                  </div>
                </Card>
              </div>

              <Card className="p-4 border-2 border-[#edcda2]">
                <h4 className="font-bold text-[#0f1620] mb-3">Occupancy Rate</h4>
                <div className="space-y-3">
                  {[
                    { train: "Rajdhani Express", occupancy: 95 },
                    { train: "Shatabdi Express", occupancy: 88 },
                    { train: "Duronto Express", occupancy: 82 },
                    { train: "Garib Rath", occupancy: 75 },
                  ].map((data, idx) => (
                    <div key={idx}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-[#1e2c3f] font-medium">{data.train}</span>
                        <span className="font-bold text-[#0f1620]">{data.occupancy}%</span>
                      </div>
                      <div className="w-full bg-[#edcda2] rounded-full h-2">
                        <div
                          className="h-2 rounded-full transition-all"
                          style={{
                            width: `${data.occupancy}%`,
                            background: "linear-gradient(to right, #de6a40, #85443e)",
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-4 border-2 border-[#b2a992]/30">
                <h4 className="font-bold text-[#0f1620] mb-3">Summary</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-3 bg-[#edcda2]/20 rounded-lg">
                    <p className="text-xs text-[#778481] mb-1">Total Bookings</p>
                    <p className="text-2xl font-bold text-[#0f1620]">8,456</p>
                  </div>
                  <div className="p-3 bg-[#edcda2]/20 rounded-lg">
                    <p className="text-xs text-[#778481] mb-1">Total Cancellations</p>
                    <p className="text-2xl font-bold text-[#0f1620]">456</p>
                  </div>
                  <div className="p-3 bg-[#edcda2]/20 rounded-lg">
                    <p className="text-xs text-[#778481] mb-1">Total Revenue</p>
                    <p className="text-2xl font-bold text-[#0f1620]">₹24.5L</p>
                  </div>
                  <div className="p-3 bg-[#edcda2]/20 rounded-lg">
                    <p className="text-xs text-[#778481] mb-1">Avg Occupancy</p>
                    <p className="text-2xl font-bold text-[#0f1620]">85%</p>
                  </div>
                </div>
              </Card>

              <Button
                className="text-white font-semibold"
                style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
              >
                <Download className="w-4 h-4 mr-2" />
                Generate Report (JSON)
              </Button>
            </Card>
          </div>
        )

      case "notifications":
        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Bell className="w-6 h-6 text-[#de6a40]" />
                Send Notifications
              </h3>
              <div className="space-y-4">
                <div>
                  <Label className="text-[#0f1620] font-semibold">Message Title</Label>
                  <Input
                    placeholder="Enter notification title"
                    className="border-[#de6a40]/30"
                    value={notification.title}
                    onChange={(e) => setNotification({ ...notification, title: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Message Body</Label>
                  <Textarea
                    placeholder="Enter notification message"
                    className="border-[#de6a40]/30"
                    rows={4}
                    value={notification.body}
                    onChange={(e) => setNotification({ ...notification, body: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Target Audience</Label>
                  <div className="flex gap-2 mt-2 flex-wrap">
                    {["All Users", "Specific Train", "Specific Route"].map((audience) => (
                      <Button key={audience} variant="outline" size="sm" className="border-[#de6a40]/30 bg-transparent">
                        {audience}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3">
                  <Button
                    className="text-white font-semibold"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send Email Notification
                  </Button>
                  <Button
                    className="text-white font-semibold"
                    style={{ background: "linear-gradient(to right, #85443e, #de6a40)" }}
                  >
                    <Send className="w-4 h-4 mr-2" />
                    Send SMS Notification
                  </Button>
                </div>
              </div>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4">Sent Notifications</h3>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr
                      className="border-b-2 border-[#edcda2]"
                      style={{
                        background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.2))",
                      }}
                    >
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Message Title</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Date Sent</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Audience</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Type</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      {
                        title: "Train Schedule Update",
                        date: "2024-01-15",
                        audience: "Train 12345",
                        type: "Email & SMS",
                      },
                      { title: "Maintenance Notice", date: "2024-01-14", audience: "All Users", type: "Email" },
                      { title: "Route Change Alert", date: "2024-01-13", audience: "Mumbai-Delhi Route", type: "SMS" },
                    ].map((notif, idx) => (
                      <tr key={idx} className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20 transition-colors">
                        <td className="py-3 px-4 text-sm font-semibold text-[#0f1620]">{notif.title}</td>
                        <td className="py-3 px-4 text-sm text-[#778481]">{notif.date}</td>
                        <td className="py-3 px-4 text-sm text-[#1e2c3f]">{notif.audience}</td>
                        <td className="py-3 px-4 text-sm text-[#778481]">{notif.type}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </div>
        )

      case "profile":
        return (
          <div className="space-y-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4">Profile Information</h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Name</Label>
                    <Input value={profileData?.name || ""} disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Email Address</Label>
                    <Input value={profileData?.email || ""} disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Phone Number</Label>
                    <Input value={profileData?.phone || ""} disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                </div>
                <p className="text-sm text-[#778481] italic">
                  Note: Contact information is non-editable. Only system administrators can update these details.
                </p>
              </div>
            </Card>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <DashboardLayout role="admin" onNavigate={setActiveSection}>
      {renderContent()}
      {/* Train Schedule Modal for viewing existing train schedules */}
      {showScheduleModal && selectedTrainSchedule && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-4xl bg-white rounded-lg shadow-xl overflow-hidden">
            <div className="p-4 border-b border-[#edcda2] flex justify-between items-center bg-[#de6a40] text-white">
              <h2 className="text-2xl font-bold">Train Schedule</h2>
              <button onClick={() => setShowScheduleModal(false)} className="text-white hover:bg-white/20 p-1 rounded">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="p-4 space-y-3 max-h-[80vh] overflow-y-auto">
              {/* Train Info Header */}
              <div className="bg-[#f5f0e8] p-3 rounded-lg">
                <div className="grid grid-cols-4 gap-3 mb-3">
                  <div>
                    <p className="text-xs font-semibold text-[#666]">Train Number</p>
                    <p className="text-base font-bold text-[#0f1620]">{selectedTrainSchedule.trainId}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#666]">Train Name</p>
                    <p className="text-base font-bold text-[#0f1620]">{selectedTrainSchedule.trainName}</p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#666]">From Station</p>
                    <p className="text-base font-bold text-[#0f1620]">
                      {selectedTrainSchedule.stations[0]?.stationName}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#666]">Destination Station</p>
                    <p className="text-base font-bold text-[#0f1620]">
                      {selectedTrainSchedule.stations[selectedTrainSchedule.stations.length - 1]?.stationName}
                    </p>
                  </div>
                </div>

                {/* Runs On */}
                <div>
                  <p className="text-xs font-semibold text-[#666] mb-2">Runs On:</p>
                  <div className="flex flex-wrap gap-2">
                    {["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"].map((day, idx) => {
                      const runningDays = convertWeekMaskToRunningDays(selectedTrainSchedule.weekMask)
                      const isRunning = runningDays[idx]
                      return (
                        <span
                          key={day}
                          className={`px-3 py-1 rounded text-xs font-bold ${
                            isRunning ? "bg-[#de6a40] text-white" : "bg-[#e8e8e8] text-[#999]"
                          }`}
                        >
                          {day}
                        </span>
                      )
                    })}
                  </div>
                </div>
              </div>

              {/* Station Schedule Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-[#de6a40] text-white">
                      <th className="px-3 py-2 text-left font-bold">S.N.</th>
                      <th className="px-3 py-2 text-left font-bold">Station Code</th>
                      <th className="px-3 py-2 text-left font-bold">Station Name</th>
                      <th className="px-3 py-2 text-left font-bold">Arrival Time</th>
                      <th className="px-3 py-2 text-left font-bold">Departure Time</th>
                      <th className="px-3 py-2 text-left font-bold">Distance</th>
                      <th className="px-3 py-2 text-left font-bold">Day</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedTrainSchedule.stations.map((station: any, idx: number) => (
                      <tr key={idx} className="border-b border-[#edcda2]/50 hover:bg-[#f9f6f0] transition-colors">
                        <td className="px-3 py-2 font-semibold text-[#0f1620]">{station.order}</td>
                        <td className="px-3 py-2 font-semibold text-[#de6a40]">{station.stationCode}</td>
                        <td className="px-3 py-2 text-[#1e2c3f]">{station.stationName}</td>
                        <td className="px-3 py-2 text-[#1e2c3f]">{station.arrivalTime || "--"}</td>
                        <td className="px-3 py-2 text-[#1e2c3f]">{station.departureTime || "--"}</td>
                        <td className="px-3 py-2 text-[#1e2c3f]">{station.distanceFromSource.toFixed(0)} km</td>
                        <td className="px-3 py-2 text-[#666]">Day {station.day}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Card>
        </div>
      )}
    </DashboardLayout>
  )
}
