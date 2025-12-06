"use client"

import { useState, useEffect } from "react"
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
  CreditCard,
  Clock,
  TrendingUp,
  XCircle,
} from "lucide-react"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

export default function PassengerDashboard() {
  const [activeSection, setActiveSection] = useState("overview")
  const [searchResults, setSearchResults] = useState<any[]>([])
  const [selectedTrain, setSelectedTrain] = useState<any>(null)
  const [numPassengers, setNumPassengers] = useState(1)
  const [passengers, setPassengers] = useState<any[]>([])
  const { toast } = useToast()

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
              {/* Notifications */}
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

              {/* Recent Bookings */}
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
            {!selectedTrain && (
              <div>
                <h3 className="text-xl font-bold text-[#0f1620] mb-5 flex items-center gap-2">
                  <Train className="w-6 h-6 text-[#de6a40]" />
                  Search Trains
                </h3>
                <div className="grid md:grid-cols-4 gap-4 mb-6">
                  <div>
                    <Label htmlFor="from" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      From Station
                    </Label>
                    <Input
                      id="from"
                      placeholder="Enter source"
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="to" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      To Station
                    </Label>
                    <Input
                      id="to"
                      placeholder="Enter destination"
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                  </div>
                  <div>
                    <Label htmlFor="date" className="text-[#0f1620] font-semibold mb-2 block text-sm">
                      Journey Date
                    </Label>
                    <Input
                      id="date"
                      type="date"
                      className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
                    />
                  </div>
                  <div className="flex items-end">
                    <Button
                      className="w-full h-10 text-white shadow-md hover:scale-105 font-semibold rounded-lg"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                      onClick={() => {
                        // API Call: TRAIN_ENDPOINTS.SEARCH
                        setSearchResults([
                          {
                            trainNo: "12345",
                            name: "Rajdhani Express",
                            departure: "10:00 AM",
                            arrival: "8:00 PM",
                            duration: "10h",
                            classes: [
                              { name: "1AC", available: 45, fare: 2500 },
                              { name: "2AC", available: 67, fare: 1800 },
                              { name: "3AC", available: 89, fare: 1200 },
                              { name: "SL", available: 120, fare: 450 },
                            ],
                          },
                          {
                            trainNo: "67890",
                            name: "Shatabdi Express",
                            departure: "2:00 PM",
                            arrival: "10:00 PM",
                            duration: "8h",
                            classes: [
                              { name: "CC", available: 78, fare: 950 },
                              { name: "EC", available: 32, fare: 1500 },
                            ],
                          },
                        ])
                      }}
                    >
                      <Search className="w-4 h-4 mr-2" />
                      Search Trains
                    </Button>
                  </div>
                </div>

                {searchResults.length > 0 && (
                  <div className="space-y-4">
                    <h4 className="text-lg font-bold text-[#0f1620]">Available Trains</h4>
                    {searchResults.map((train, idx) => (
                      <Card
                        key={idx}
                        className="p-5 border-2 border-[#b2a992]/30 hover:border-[#de6a40] transition-all"
                      >
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            <h4 className="text-lg font-bold text-[#0f1620]">
                              {train.trainNo} - {train.name}
                            </h4>
                            <p className="text-sm text-[#778481]">
                              Departure: {train.departure} | Arrival: {train.arrival} | Duration: {train.duration}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                          {train.classes.map((cls: any) => (
                            <div
                              key={cls.name}
                              className="p-3 bg-[#edcda2]/20 rounded-lg border border-[#de6a40]/30 hover:bg-[#edcda2]/40 transition-all cursor-pointer"
                              onClick={() => {
                                setSelectedTrain({ ...train, selectedClass: cls })
                              }}
                            >
                              <p className="font-bold text-[#0f1620] text-sm">{cls.name}</p>
                              <p className="text-xs text-[#778481]">Available: {cls.available}</p>
                              <p className="text-xs font-bold text-[#de6a40]">₹{cls.fare}</p>
                            </div>
                          ))}
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            )}

            {selectedTrain && passengers.length === 0 && (
              <div className="p-6 bg-[#edcda2]/10 rounded-xl border-2 border-[#de6a40]/30">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-bold text-[#0f1620]">
                    Selected: {selectedTrain.trainNo} - {selectedTrain.name} ({selectedTrain.selectedClass.name})
                  </h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedTrain(null)
                      setNumPassengers(1)
                    }}
                    className="border-2 border-[#de6a40] text-[#de6a40] rounded-lg"
                  >
                    Change Train
                  </Button>
                </div>
                <div className="space-y-4">
                  <div>
                    <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Number of Passengers</Label>
                    <Input
                      type="number"
                      min="1"
                      max="6"
                      value={numPassengers}
                      onChange={(e) => setNumPassengers(Number.parseInt(e.target.value) || 1)}
                      className="border-2 border-[#de6a40]/30 bg-white rounded-lg w-32"
                    />
                    <p className="text-xs text-[#778481] mt-1">Maximum 6 passengers per booking</p>
                  </div>
                  <Button
                    className="text-white rounded-lg"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    onClick={() => {
                      if (selectedTrain.selectedClass.available >= numPassengers) {
                        setPassengers(Array(numPassengers).fill({}))
                      } else {
                        toast({
                          title: "Insufficient Seats",
                          description: "Not enough seats available!",
                          variant: "destructive",
                        })
                      }
                    }}
                  >
                    Continue
                  </Button>
                </div>
              </div>
            )}

            {selectedTrain && passengers.length > 0 && (
              <div className="p-6 bg-[#edcda2]/10 rounded-xl border-2 border-[#de6a40]/30">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-bold text-[#0f1620]">Enter Passenger Details</h4>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPassengers([])
                      setNumPassengers(1)
                    }}
                    className="border-2 border-[#de6a40] text-[#de6a40] rounded-lg"
                  >
                    Back
                  </Button>
                </div>

                <div className="space-y-6">
                  {passengers.map((_, index) => (
                    <Card key={index} className="p-4 border-2 border-[#b2a992]/30">
                      <h5 className="font-bold text-[#0f1620] mb-3">Passenger {index + 1}</h5>
                      <div className="grid md:grid-cols-3 gap-4 mb-3">
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Name</Label>
                          <Input
                            placeholder="Enter full name"
                            className="border-2 border-[#de6a40]/30 bg-white rounded-lg"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Age</Label>
                          <Input
                            type="number"
                            placeholder="Enter age"
                            className="border-2 border-[#de6a40]/30 bg-white rounded-lg"
                          />
                        </div>
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Gender</Label>
                          <Select>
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
                      </div>
                      <div className="grid md:grid-cols-2 gap-4 mb-3">
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">ID Type</Label>
                          <Select>
                            <SelectTrigger className="border-2 border-[#de6a40]/30 bg-white rounded-lg">
                              <SelectValue placeholder="Select ID type" />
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
                        <div>
                          <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">ID Number</Label>
                          <Input
                            placeholder="Enter ID number"
                            className="border-2 border-[#de6a40]/30 bg-white rounded-lg"
                          />
                        </div>
                      </div>
                      <div>
                        <Label className="text-sm font-semibold text-[#0f1620] mb-2 block">Berth Preference</Label>
                        <Select>
                          <SelectTrigger className="border-2 border-[#de6a40]/30 bg-white rounded-lg">
                            <SelectValue placeholder="Select berth preference" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="lower">Lower</SelectItem>
                            <SelectItem value="middle">Middle</SelectItem>
                            <SelectItem value="upper">Upper</SelectItem>
                            <SelectItem value="side-lower">Side Lower</SelectItem>
                            <SelectItem value="side-upper">Side Upper</SelectItem>
                            <SelectItem value="no-preference">No Preference</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </Card>
                  ))}
                </div>

                <div className="mt-6 p-4 bg-white rounded-lg border-2 border-[#de6a40]/30">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[#778481]">Base Fare ({numPassengers} passengers):</span>
                    <span className="font-bold text-[#0f1620]">
                      ₹{selectedTrain.selectedClass.fare * numPassengers}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[#778481]">GST & Service Charges:</span>
                    <span className="font-bold text-[#0f1620]">
                      ₹{Math.round(selectedTrain.selectedClass.fare * numPassengers * 0.05)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center pt-2 border-t-2 border-[#de6a40]/30">
                    <span className="font-bold text-[#0f1620] text-lg">Total Amount:</span>
                    <span className="font-bold text-[#de6a40] text-xl">
                      ₹{Math.round(selectedTrain.selectedClass.fare * numPassengers * 1.05)}
                    </span>
                  </div>
                </div>

                <div className="flex gap-3 mt-6">
                  <Button
                    className="flex-1 text-white rounded-lg shadow-md hover:scale-105 font-semibold"
                    style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    onClick={() => {
                      // API Call: BOOKING_ENDPOINTS.CREATE
                      toast({
                        title: "Payment",
                        description: "Proceeding to payment gateway...",
                      })
                    }}
                  >
                    <CreditCard className="w-4 h-4 mr-2" />
                    Proceed to Payment
                  </Button>
                </div>
              </div>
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
              />
              <Button
                className="h-12 px-8 text-white shadow-md hover:scale-105 font-semibold rounded-lg"
                style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                onClick={() => {
                  // API Call: PNR_ENDPOINTS.CHECK_STATUS
                  toast({
                    title: "Fetching PNR",
                    description: "Fetching PNR status...",
                  })
                }}
              >
                <Search className="w-4 h-4 mr-2" />
                Check Status
              </Button>
            </div>

            <p className="text-sm text-[#778481] text-center py-8">
              Enter a PNR number above to check the current status of your booking
            </p>
          </div>
        )

      case "cancel":
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-bold text-[#0f1620] mb-5 flex items-center gap-2">
              <XCircle className="w-6 h-6 text-[#de6a40]" />
              Cancel Ticket
            </h3>

            <Card className="p-6 border-2 border-[#de6a40]/30">
              <h4 className="text-lg font-bold text-[#0f1620] mb-4">Active Upcoming Journeys</h4>
              <div className="space-y-4">
                {[
                  {
                    pnr: "2345678901",
                    train: "12345 - Rajdhani Express",
                    route: "Mumbai → Delhi",
                    date: "25 Jan 2025",
                    passengers: 2,
                  },
                  {
                    pnr: "3456789012",
                    train: "67890 - Shatabdi Express",
                    route: "Delhi → Agra",
                    date: "28 Jan 2025",
                    passengers: 1,
                  },
                ].map((booking, idx) => (
                  <div
                    key={idx}
                    className="p-5 bg-[#edcda2]/10 rounded-lg border-2 border-[#b2a992]/30 hover:border-[#de6a40] transition-all"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h5 className="font-bold text-[#0f1620]">PNR: {booking.pnr}</h5>
                        <p className="text-sm text-[#778481]">{booking.train}</p>
                        <p className="text-sm text-[#778481]">
                          {booking.route} • {booking.date}
                        </p>
                        <p className="text-xs text-[#778481] mt-1">Passengers: {booking.passengers}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-2 border-red-500 text-red-500 hover:bg-red-500 hover:text-white rounded-lg bg-transparent"
                        onClick={() => {
                          if (confirm("Cancel entire ticket for all passengers?")) {
                            // API Call: BOOKING_ENDPOINTS.CANCEL_FULL
                            toast({
                              title: "Cancellation Initiated",
                              description: "Full cancellation initiated. Refund will be processed.",
                            })
                          }
                        }}
                      >
                        <XCircle className="w-3 h-3 mr-1" />
                        Total Cancellation
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        className="border-2 border-[#de6a40] text-[#de6a40] hover:bg-[#de6a40] hover:text-white rounded-lg bg-transparent"
                        onClick={() => {
                          // Show modal for partial cancellation
                          toast({
                            title: "Partial Cancellation",
                            description: "Opening passenger selection for partial cancellation...",
                          })
                        }}
                      >
                        Partial Cancellation
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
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
              <div className="flex gap-3">
                <Select>
                  <SelectTrigger className="w-40 border-2 border-[#de6a40]/30 rounded-lg">
                    <SelectValue placeholder="Filter by status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All</SelectItem>
                    <SelectItem value="booked">Booked</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                    <SelectItem value="refunded">Refunded</SelectItem>
                  </SelectContent>
                </Select>
                <Input type="date" className="w-40 border-2 border-[#de6a40]/30 rounded-lg" />
              </div>
            </div>

            <div className="space-y-3">
              {[
                {
                  pnr: "2345678901",
                  train: "12345 - Rajdhani",
                  route: "Mumbai → Delhi",
                  date: "25 Jan 2025",
                  status: "Confirmed",
                  amount: "₹1,250",
                },
                {
                  pnr: "3456789012",
                  train: "67890 - Shatabdi",
                  route: "Delhi → Agra",
                  date: "20 Jan 2025",
                  status: "Cancelled",
                  amount: "₹800",
                  refund: "₹720",
                },
                {
                  pnr: "4567890123",
                  train: "11111 - Duronto",
                  route: "Chennai → Bangalore",
                  date: "15 Jan 2025",
                  status: "Completed",
                  amount: "₹950",
                },
              ].map((transaction, idx) => (
                <Card key={idx} className="p-5 border-2 border-[#b2a992]/30 hover:border-[#de6a40] transition-all">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className="p-3 rounded-lg shadow-md"
                        style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
                      >
                        <Ticket className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-bold text-[#0f1620]">PNR: {transaction.pnr}</h4>
                        <p className="text-sm text-[#778481]">{transaction.train}</p>
                        <p className="text-sm text-[#778481]">
                          {transaction.route} • {transaction.date}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span
                        className={`px-4 py-1.5 rounded-lg text-sm font-bold ${
                          transaction.status === "Confirmed"
                            ? "bg-green-500 text-white"
                            : transaction.status === "Cancelled"
                              ? "bg-red-500 text-white"
                              : "bg-blue-500 text-white"
                        }`}
                      >
                        {transaction.status}
                      </span>
                      <p className="text-sm font-bold text-[#0f1620] mt-2">{transaction.amount}</p>
                      {transaction.refund && <p className="text-xs text-green-600">Refund: {transaction.refund}</p>}
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <Button
                      size="sm"
                      className="text-white rounded-lg"
                      style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      View Details
                    </Button>
                    {transaction.status === "Confirmed" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-2 border-[#de6a40] text-[#de6a40] rounded-lg bg-transparent"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Download E-Ticket
                      </Button>
                    )}
                    {transaction.status === "Cancelled" && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-2 border-[#de6a40] text-[#de6a40] rounded-lg bg-transparent"
                      >
                        <Download className="w-3 h-3 mr-1" />
                        Cancellation Receipt
                      </Button>
                    )}
                  </div>
                </Card>
              ))}
            </div>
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

            {/* Chart Display */}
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
              {/* Personal Details */}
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

              {/* Change Password */}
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
    </DashboardLayout>
  )
}
