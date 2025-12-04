"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/DashboardLayout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Train,
  IndianRupee,
  AlertTriangle,
  Bell,
  Plus,
  Trash2,
  Edit,
  Send,
  BarChart3,
  Download,
  Users,
  XCircle,
} from "lucide-react"

export default function AdminDashboard() {
  const [activeSection, setActiveSection] = useState("overview")
  const [selectedTrain, setSelectedTrain] = useState("")
  const [cancellationReason, setCancellationReason] = useState("")
  const [notification, setNotification] = useState({
    title: "",
    body: "",
    audience: "all",
  })
  const [reportType, setReportType] = useState("bookings")
  const [dateRange, setDateRange] = useState({ start: "", end: "" })

  const [trainForm, setTrainForm] = useState({
    id: "",
    name: "",
    source: "",
    destination: "",
    stations: "",
    classes: "",
    coaches: "",
  })

  const [scheduleForm, setScheduleForm] = useState({
    stations: "",
  })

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
                Add New Train
              </h3>
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <Label className="text-[#0f1620] font-semibold">Train ID</Label>
                  <Input
                    placeholder="Enter Train ID"
                    className="border-[#de6a40]/30"
                    value={trainForm.id}
                    onChange={(e) => setTrainForm({ ...trainForm, id: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Train Name</Label>
                  <Input
                    placeholder="Enter Train Name"
                    className="border-[#de6a40]/30"
                    value={trainForm.name}
                    onChange={(e) => setTrainForm({ ...trainForm, name: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Source Station</Label>
                  <Input
                    placeholder="Enter Source"
                    className="border-[#de6a40]/30"
                    value={trainForm.source}
                    onChange={(e) => setTrainForm({ ...trainForm, source: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-[#0f1620] font-semibold">Destination Station</Label>
                  <Input
                    placeholder="Enter Destination"
                    className="border-[#de6a40]/30"
                    value={trainForm.destination}
                    onChange={(e) => setTrainForm({ ...trainForm, destination: e.target.value })}
                  />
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
                    value={trainForm.stations}
                    onChange={(e) => setTrainForm({ ...trainForm, stations: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">Class List with Fare per KM</Label>
                  <Textarea
                    placeholder="e.g., 1AC-5.50, 2AC-3.80, 3AC-2.40, SL-1.20 (Class-FarePerKM)"
                    className="border-[#de6a40]/30"
                    rows={2}
                    value={trainForm.classes}
                    onChange={(e) => setTrainForm({ ...trainForm, classes: e.target.value })}
                  />
                </div>
                <div className="md:col-span-2">
                  <Label className="text-[#0f1620] font-semibold">Coach List with Class & Seats</Label>
                  <Textarea
                    placeholder="e.g., A1-1AC-60, B1-2AC-72"
                    className="border-[#de6a40]/30"
                    rows={2}
                    value={trainForm.coaches}
                    onChange={(e) => setTrainForm({ ...trainForm, coaches: e.target.value })}
                  />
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
                <Button variant="destructive" className="font-semibold">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Confirm Train Cancellation
                </Button>
              </div>
            </Card>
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
              <h3 className="text-xl font-bold text-[#0f1620] mb-4">Admin Profile</h3>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Admin Name</Label>
                    <Input value="Admin Manager" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Admin ID</Label>
                    <Input value="ADM-2024-001" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Email Address</Label>
                    <Input value="admin.manager@railyatra.com" disabled className="bg-gray-100 border-[#de6a40]/30" />
                  </div>
                  <div>
                    <Label className="text-[#0f1620] font-semibold">Phone Number</Label>
                    <Input value="+91 9876543210" disabled className="bg-gray-100 border-[#de6a40]/30" />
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
    </DashboardLayout>
  )
}
