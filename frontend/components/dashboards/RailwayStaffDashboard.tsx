"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/DashboardLayout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Train, Calendar, TrendingUp, AlertTriangle, Bell, Plus, Trash2, Edit, Send } from "lucide-react"

export default function RailwayStaffDashboard() {
  const [activeSection, setActiveSection] = useState("overview")

  const [trainForm, setTrainForm] = useState({
    trainId: "",
    name: "",
    source: "",
    destination: "",
    runningDays: [] as string[],
    stations: [] as { name: string; arrivalTime: string; departureTime: string }[],
    classes: [] as string[],
    coaches: [] as { coachNumber: string; class: string; seats: number }[],
  })

  const [selectedTrain, setSelectedTrain] = useState("")
  const [cancellationReason, setCancellationReason] = useState("")
  const [notification, setNotification] = useState({
    title: "",
    body: "",
    audience: "all",
  })

  const renderContent = () => {
    switch (activeSection) {
      case "overview":
        return (
          <div className="space-y-6">
            <div className="grid md:grid-cols-3 gap-4">
              <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}>
                    <Train className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-[#778481] font-medium">Total Active Trains</p>
                    <p className="text-3xl font-bold text-[#0f1620]">156</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, #85443e, #de6a40)" }}>
                    <Calendar className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-[#778481] font-medium">Upcoming Departures Today</p>
                    <p className="text-3xl font-bold text-[#0f1620]">42</p>
                  </div>
                </div>
              </Card>

              <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-xl" style={{ background: "linear-gradient(135deg, #b2a992, #778481)" }}>
                    <TrendingUp className="w-8 h-8 text-white" />
                  </div>
                  <div>
                    <p className="text-sm text-[#778481] font-medium">Updates This Month</p>
                    <p className="text-3xl font-bold text-[#0f1620]">28</p>
                  </div>
                </div>
              </Card>
            </div>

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

            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl">
              <h3 className="text-lg font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#de6a40]" />
                Recent Notifications
              </h3>
              <div className="space-y-3">
                {[
                  { title: "Train 12345 Schedule Changed", sender: "System", time: "2 hours ago" },
                  { title: "New Train Added to Network", sender: "Admin", time: "5 hours ago" },
                  { title: "Maintenance Update for Route A", sender: "System", time: "1 day ago" },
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
                Add New Train
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-[#0f1620] font-semibold">Train ID</Label>
                  <Input placeholder="Enter Train ID" className="border-[#de6a40]/30" />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Train Name</Label>
                  <Input placeholder="Enter Train Name" className="border-[#de6a40]/30" />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Source Station</Label>
                  <Input placeholder="Enter Source" className="border-[#de6a40]/30" />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Destination Station</Label>
                  <Input placeholder="Enter Destination" className="border-[#de6a40]/30" />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">Running Days</Label>
                  <div className="flex gap-2 mt-2">
                    {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => (
                      <Button
                        key={day}
                        variant="outline"
                        size="sm"
                        className="border-[#de6a40]/30 hover:bg-[#de6a40] hover:text-white bg-transparent"
                      >
                        {day}
                      </Button>
                    ))}
                  </div>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">
                    Station List (Comma separated with arrival/departure times)
                  </Label>
                  <Textarea
                    placeholder="e.g., Mumbai-08:00-08:05, Pune-11:00-11:10"
                    className="border-[#de6a40]/30"
                    rows={3}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">Class List with Fare per KM</Label>
                  <Textarea
                    placeholder="e.g., 1AC-5.50, 2AC-3.80, 3AC-2.40, SL-1.20 (Class-FarePerKM)"
                    className="border-[#de6a40]/30"
                    rows={2}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">Coach List with Class & Seats</Label>
                  <Textarea placeholder="e.g., A1-1AC-60, B1-2AC-72" className="border-[#de6a40]/30" rows={2} />
                </div>
              </div>
              <Button
                className="mt-4 text-white font-semibold"
                style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Train
              </Button>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4 flex items-center gap-2">
                <Trash2 className="w-6 h-6 text-red-600" />
                Remove Train
              </h3>
              <div className="space-y-4">
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Label className="text-[#0f1620] font-semibold">Enter Train ID</Label>
                    <Input
                      placeholder="Enter Train ID to search"
                      className="border-[#de6a40]/30"
                      value={selectedTrain}
                      onChange={(e) => setSelectedTrain(e.target.value)}
                    />
                  </div>
                  <Button
                    variant="outline"
                    className="mt-7 border-[#de6a40] text-[#de6a40] hover:bg-[#de6a40] hover:text-white bg-transparent"
                  >
                    Search
                  </Button>
                </div>

                {selectedTrain && (
                  <div className="mt-4 p-4 border-2 border-[#de6a40]/30 rounded-lg bg-[#edcda2]/10">
                    <h4 className="font-bold text-[#0f1620] mb-2">Train Details</h4>
                    <div className="space-y-2 text-sm">
                      <p>
                        <span className="font-semibold text-[#0f1620]">Train ID:</span>{" "}
                        <span className="text-[#1e2c3f]">{selectedTrain}</span>
                      </p>
                      <p>
                        <span className="font-semibold text-[#0f1620]">Train Name:</span>{" "}
                        <span className="text-[#1e2c3f]">Rajdhani Express</span>
                      </p>
                      <p>
                        <span className="font-semibold text-[#0f1620]">Route:</span>{" "}
                        <span className="text-[#1e2c3f]">Mumbai - Delhi</span>
                      </p>
                      <p>
                        <span className="font-semibold text-[#0f1620]">Status:</span>{" "}
                        <span className="text-green-600">Active</span>
                      </p>
                    </div>
                    <Button variant="destructive" className="mt-4 font-semibold">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Confirm Remove Train
                    </Button>
                  </div>
                )}
              </div>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl">
              <h3 className="text-xl font-bold text-[#0f1620] mb-4">View Existing Trains</h3>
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
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Source - Destination</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Status</th>
                      <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: "12345", name: "Rajdhani Express", route: "Mumbai - Delhi", status: "Active" },
                      { id: "12346", name: "Shatabdi Express", route: "Delhi - Agra", status: "Active" },
                      { id: "12347", name: "Duronto Express", route: "Mumbai - Kolkata", status: "Active" },
                    ].map((train) => (
                      <tr
                        key={train.id}
                        className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20 transition-colors"
                      >
                        <td className="py-3 px-4 text-sm font-semibold text-[#0f1620]">{train.id}</td>
                        <td className="py-3 px-4 text-sm text-[#1e2c3f]">{train.name}</td>
                        <td className="py-3 px-4 text-sm text-[#1e2c3f]">{train.route}</td>
                        <td className="py-3 px-4">
                          <span className="px-3 py-1 bg-green-500 text-white rounded-lg text-xs font-bold">
                            {train.status}
                          </span>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex gap-2">
                            <Button size="sm" variant="ghost" className="text-[#de6a40] hover:bg-[#de6a40]/10">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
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
                  <Input placeholder="Enter Train ID to update" className="border-[#de6a40]/30" />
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
                              <Input type="number" placeholder="0.00" className="w-24 border-[#de6a40]/30" />
                            </td>
                            <td className="py-2 px-4">
                              <Input type="number" placeholder="0.00" className="w-24 border-[#de6a40]/30" />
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
                    <Input placeholder="Enter Train ID" className="border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Journey Date</Label>
                    <Input type="date" className="border-[#de6a40]/30" />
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
                <Button variant="destructive" className="font-semibold">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Confirm Train Cancellation
                </Button>
              </div>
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
              <h3 className="text-xl font-bold text-[#0f1620] mb-4">Staff Profile</h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Staff Name</Label>
                    <Input value="Staff Kumar" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Employee ID</Label>
                    <Input value="RS-2024-001" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Email Address</Label>
                    <Input value="staff.kumar@railyatra.com" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Phone Number</Label>
                    <Input value="+91 9876543210" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                </div>
                <p className="text-sm text-[#778481] italic">
                  Note: Contact information is non-editable. Contact admin to update.
                </p>
              </div>
            </Card>
          </div>
        )

      default:
        return <div>Select a section</div>
    }
  }

  return (
    <DashboardLayout role="railway_staff" onNavigate={setActiveSection}>
      {renderContent()}
    </DashboardLayout>
  )
}
