"use client"

import { useState } from "react"
import DashboardLayout from "@/components/layout/DashboardLayout"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Search, XCircle, CheckCircle, AlertTriangle, Upload, Eye } from "lucide-react"
import { Checkbox } from "@/components/ui/checkbox"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"

export default function TicketCheckingStaffDashboard() {
  const [activeSection, setActiveSection] = useState("overview")
  const [selectedPassengers, setSelectedPassengers] = useState<string[]>([])
  const [cancellationType, setCancellationType] = useState("full")
  const [verificationData, setVerificationData] = useState<any[]>([])

  const renderOverview = () => (
    <div className="space-y-6">
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="p-5 border-2 border-[#de6a40]/30 bg-white shadow-md rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#778481] font-semibold">Total Tickets Checked Today</p>
              <h3 className="text-3xl font-bold text-[#0f1620] mt-1">234</h3>
            </div>
            <div
              className="p-3 rounded-xl shadow-md"
              style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
            >
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-2 border-red-500/30 bg-white shadow-md rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#778481] font-semibold">Cancelled Tickets (Today)</p>
              <h3 className="text-3xl font-bold text-[#0f1620] mt-1">8</h3>
            </div>
            <div className="p-3 rounded-xl shadow-md bg-red-500">
              <XCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>

        <Card className="p-5 border-2 border-amber-500/30 bg-white shadow-md rounded-xl hover:shadow-lg transition-shadow">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-[#778481] font-semibold">Violations Reported</p>
              <h3 className="text-3xl font-bold text-[#0f1620] mt-1">12</h3>
            </div>
            <div className="p-3 rounded-xl shadow-md bg-amber-500">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-4">Recent Notifications</h2>
        <div className="space-y-3">
          {[
            { message: "Train 12345 running 15 minutes late", time: "10 mins ago", type: "info" },
            { message: "Violation reported in Coach A1", time: "25 mins ago", type: "warning" },
            { message: "Emergency cancellation processed", time: "1 hour ago", type: "urgent" },
          ].map((notif, idx) => (
            <div key={idx} className="p-3 border-l-4 border-[#de6a40] bg-[#edcda2]/20 rounded-lg">
              <p className="text-sm font-semibold text-[#0f1620]">{notif.message}</p>
              <p className="text-xs text-[#778481] mt-1">{notif.time}</p>
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-5">Recent Ticket Cancellations</h2>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr
                className="border-b-2 border-[#de6a40]/30"
                style={{ background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.2))" }}
              >
                <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Time</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">PNR</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Passenger</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Reason</th>
                <th className="text-left py-3 px-4 text-sm font-bold text-[#0f1620]">Type</th>
              </tr>
            </thead>
            <tbody>
              {[
                { time: "11:30 AM", pnr: "2345678903", name: "Amit Singh", reason: "Absence", type: "Full" },
                { time: "10:15 AM", pnr: "2345678904", name: "Rahul Verma", reason: "Violation", type: "Partial" },
                { time: "09:45 AM", pnr: "2345678905", name: "Sneha Patel", reason: "Absence", type: "Full" },
              ].map((cancel, idx) => (
                <tr key={idx} className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20 transition-colors">
                  <td className="py-3 px-4 text-sm text-[#778481]">{cancel.time}</td>
                  <td className="py-3 px-4 text-sm font-semibold text-[#0f1620]">{cancel.pnr}</td>
                  <td className="py-3 px-4 text-sm text-[#1e2c3f]">{cancel.name}</td>
                  <td className="py-3 px-4 text-sm text-[#778481]">{cancel.reason}</td>
                  <td className="py-3 px-4">
                    <span className="px-3 py-1 rounded-lg text-xs font-bold bg-[#de6a40]/20 text-[#85443e]">
                      {cancel.type}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )

  const renderPNRStatus = () => (
    <div className="space-y-6">
      <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-4">Check PNR Status</h2>
        <div className="flex gap-4 mb-6">
          <div className="flex-1">
            <Label htmlFor="pnr" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Enter PNR Number
            </Label>
            <Input
              id="pnr"
              placeholder="Enter 10-digit PNR"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
          </div>
          <div className="flex items-end">
            <Button
              className="text-white font-semibold shadow-md hover:scale-105 h-10 rounded-lg"
              style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>

        <div className="mt-6 p-4 bg-[#edcda2]/10 border-2 border-[#b2a992]/30 rounded-xl">
          <h3 className="font-bold text-[#0f1620] mb-3">PNR: 2345678901</h3>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-[#778481]">Train Number</p>
              <p className="font-semibold text-[#0f1620]">12345 - Rajdhani Express</p>
            </div>
            <div>
              <p className="text-sm text-[#778481]">Class</p>
              <p className="font-semibold text-[#0f1620]">2A (AC 2 Tier)</p>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="text-sm font-bold text-[#0f1620] mb-2">Passengers</h4>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-[#de6a40]/30">
                  <th className="text-left py-2">Name</th>
                  <th className="text-left py-2">Seat / Berth</th>
                  <th className="text-left py-2">Status</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="py-2">Rajesh Kumar</td>
                  <td className="py-2">A1/32 (LB)</td>
                  <td className="py-2">
                    <span className="text-green-600 font-bold">Confirmed</span>
                  </td>
                </tr>
                <tr>
                  <td className="py-2">Priya Kumar</td>
                  <td className="py-2">A1/33 (MB)</td>
                  <td className="py-2">
                    <span className="text-green-600 font-bold">Confirmed</span>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </Card>
    </div>
  )

  const renderViewChart = () => (
    <div className="space-y-6">
      <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-4">View Reservation Chart</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <Label htmlFor="train-id" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Train ID
            </Label>
            <Input
              id="train-id"
              placeholder="Enter Train ID"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
          </div>
          <div>
            <Label htmlFor="journey-date" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Journey Date
            </Label>
            <Input
              id="journey-date"
              type="date"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
          </div>
        </div>
        <Button
          className="text-white font-semibold shadow-md hover:scale-105 rounded-lg"
          style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
        >
          <Eye className="w-4 h-4 mr-2" />
          View Chart
        </Button>

        <div className="mt-6 overflow-x-auto">
          <h3 className="font-bold text-[#0f1620] mb-3">Chart for Train 12345 - AC 2 Tier (A1)</h3>
          <table className="w-full text-sm">
            <thead>
              <tr
                className="border-b-2 border-[#de6a40]/30"
                style={{ background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.2))" }}
              >
                <th className="text-left py-3 px-4 font-bold text-[#0f1620]">Berth</th>
                <th className="text-left py-3 px-4 font-bold text-[#0f1620]">PNR</th>
                <th className="text-left py-3 px-4 font-bold text-[#0f1620]">Passenger Name</th>
                <th className="text-left py-3 px-4 font-bold text-[#0f1620]">Age</th>
                <th className="text-left py-3 px-4 font-bold text-[#0f1620]">Gender</th>
              </tr>
            </thead>
            <tbody>
              {[
                { berth: "1 (LB)", pnr: "2345678901", name: "Rajesh Kumar", age: 35, gender: "M" },
                { berth: "2 (MB)", pnr: "2345678901", name: "Priya Kumar", age: 32, gender: "F" },
                { berth: "3 (UB)", pnr: "2345678902", name: "Amit Singh", age: 28, gender: "M" },
              ].map((row, idx) => (
                <tr key={idx} className="border-b border-[#edcda2]/50 hover:bg-[#edcda2]/20">
                  <td className="py-3 px-4 font-semibold text-[#0f1620]">{row.berth}</td>
                  <td className="py-3 px-4 text-[#778481]">{row.pnr}</td>
                  <td className="py-3 px-4 text-[#1e2c3f]">{row.name}</td>
                  <td className="py-3 px-4 text-[#778481]">{row.age}</td>
                  <td className="py-3 px-4 text-[#778481]">{row.gender}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  )

  const renderTicketVerification = () => (
    <div className="space-y-6">
      <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-4">Ticket Verification</h2>
        <div className="grid md:grid-cols-2 gap-4 mb-6">
          <div>
            <Label htmlFor="train-id-verify" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Train ID
            </Label>
            <Input
              id="train-id-verify"
              placeholder="Enter Train ID"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
          </div>
          <div>
            <Label htmlFor="journey-date-verify" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Journey Date
            </Label>
            <Input
              id="journey-date-verify"
              type="date"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
          </div>
        </div>
        <Button
          className="text-white font-semibold shadow-md hover:scale-105 rounded-lg mb-6"
          style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
        >
          <Search className="w-4 h-4 mr-2" />
          Load Passenger List
        </Button>

        <div className="space-y-4">
          <h3 className="font-bold text-[#0f1620]">AC 2 Tier (A1) - Passenger Verification</h3>

          {/* PNR Group 1 */}
          <div className="p-4 bg-[#edcda2]/10 border-2 border-[#b2a992]/30 rounded-xl">
            <h4 className="font-bold text-[#0f1620] mb-3">PNR: 2345678901</h4>
            <div className="space-y-2">
              {[
                { name: "Rajesh Kumar", age: 35, gender: "M", berth: "1 (LB)", seat: "A1/1" },
                { name: "Priya Kumar", age: 32, gender: "F", berth: "2 (MB)", seat: "A1/2" },
              ].map((passenger, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between p-3 bg-white rounded-lg border border-[#de6a40]/20"
                >
                  <div className="flex-1">
                    <p className="font-semibold text-[#0f1620]">{passenger.name}</p>
                    <p className="text-xs text-[#778481]">
                      {passenger.age} yrs, {passenger.gender} | {passenger.seat} - {passenger.berth}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox id={`present-${idx}`} />
                      <span className="text-sm font-semibold text-green-600">Present</span>
                    </label>
                    <label className="flex items-center gap-2 cursor-pointer">
                      <Checkbox id={`absent-${idx}`} />
                      <span className="text-sm font-semibold text-red-600">Absent</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* PNR Group 2 */}
          <div className="p-4 bg-[#edcda2]/10 border-2 border-[#b2a992]/30 rounded-xl">
            <h4 className="font-bold text-[#0f1620] mb-3">PNR: 2345678902</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-[#de6a40]/20">
                <div className="flex-1">
                  <p className="font-semibold text-[#0f1620]">Amit Singh</p>
                  <p className="text-xs text-[#778481]">28 yrs, M | A1/3 - 3 (UB)</p>
                </div>
                <div className="flex items-center gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox />
                    <span className="text-sm font-semibold text-green-600">Present</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <Checkbox />
                    <span className="text-sm font-semibold text-red-600">Absent</span>
                  </label>
                </div>
              </div>
            </div>
          </div>

          <Button
            className="w-full text-white font-semibold shadow-md hover:scale-105 rounded-lg"
            style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
          >
            <CheckCircle className="w-4 h-4 mr-2" />
            Submit Verification
          </Button>
        </div>
      </Card>
    </div>
  )

  const renderCancelTicket = () => (
    <div className="space-y-6">
      <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-4">Cancel Ticket</h2>

        <div className="mb-6">
          <Label htmlFor="cancel-pnr" className="text-[#0f1620] font-semibold mb-2 block text-sm">
            Enter PNR Number
          </Label>
          <div className="flex gap-4">
            <Input
              id="cancel-pnr"
              placeholder="Enter 10-digit PNR"
              className="border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg"
            />
            <Button
              className="text-white font-semibold shadow-md hover:scale-105 h-10 rounded-lg"
              style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
            >
              <Search className="w-4 h-4 mr-2" />
              Fetch
            </Button>
          </div>
        </div>

        <div className="p-4 bg-[#edcda2]/10 border-2 border-[#b2a992]/30 rounded-xl mb-6">
          <h3 className="font-bold text-[#0f1620] mb-3">PNR: 2345678901</h3>
          <p className="text-sm text-[#778481] mb-4">Train: 12345 - Rajdhani Express | Class: 2A</p>

          <div className="space-y-2 mb-4">
            {[
              { name: "Rajesh Kumar", age: 35, berth: "A1/1 (LB)" },
              { name: "Priya Kumar", age: 32, berth: "A1/2 (MB)" },
            ].map((passenger, idx) => (
              <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-[#de6a40]/20">
                <Checkbox id={`cancel-${idx}`} />
                <label htmlFor={`cancel-${idx}`} className="flex-1 cursor-pointer">
                  <p className="font-semibold text-[#0f1620]">{passenger.name}</p>
                  <p className="text-xs text-[#778481]">
                    {passenger.age} yrs | {passenger.berth}
                  </p>
                </label>
              </div>
            ))}
          </div>

          <div className="mb-4">
            <Label className="text-[#0f1620] font-semibold mb-2 block text-sm">Cancellation Type</Label>
            <RadioGroup value={cancellationType} onValueChange={setCancellationType}>
              <div className="flex items-center space-x-2 mb-2">
                <RadioGroupItem value="full" id="full" />
                <Label htmlFor="full" className="cursor-pointer">
                  Full Cancellation (All Passengers)
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="partial" id="partial" />
                <Label htmlFor="partial" className="cursor-pointer">
                  Partial Cancellation (Selected Passengers)
                </Label>
              </div>
            </RadioGroup>
          </div>

          <div className="mb-4">
            <Label htmlFor="cancel-reason" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Reason for Cancellation
            </Label>
            <select
              id="cancel-reason"
              className="w-full border-2 border-[#de6a40]/30 focus:border-[#de6a40] bg-[#edcda2]/20 h-10 rounded-lg px-3"
            >
              <option>Absence</option>
              <option>Violation</option>
              <option>Other</option>
            </select>
          </div>

          <div className="mb-4">
            <Label htmlFor="photo-proof" className="text-[#0f1620] font-semibold mb-2 block text-sm">
              Photo Proof (Required for Violations)
            </Label>
            <div className="border-2 border-dashed border-[#de6a40]/30 rounded-lg p-4 text-center bg-[#edcda2]/10">
              <Upload className="w-8 h-8 mx-auto mb-2 text-[#778481]" />
              <p className="text-sm text-[#778481]">Click to upload or drag and drop</p>
              <input type="file" className="hidden" id="photo-proof" accept="image/*" />
            </div>
          </div>

          <Button
            className="w-full text-white font-semibold shadow-md hover:scale-105 rounded-lg"
            style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
          >
            <XCircle className="w-4 h-4 mr-2" />
            Process Cancellation
          </Button>
        </div>
      </Card>
    </div>
  )

  const renderProfile = () => (
    <div className="space-y-6">
      <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg rounded-xl">
        <h2 className="text-xl font-bold text-[#0f1620] mb-6">Profile Information</h2>
        <div className="grid md:grid-cols-2 gap-6">
          <div>
            <Label className="text-[#0f1620] font-semibold mb-2 block text-sm">TTE Name</Label>
            <Input
              value="Inspector Singh"
              className="border-2 border-[#de6a40]/30 bg-[#edcda2]/20 h-10 rounded-lg"
              readOnly
            />
          </div>
          <div>
            <Label className="text-[#0f1620] font-semibold mb-2 block text-sm">Employee ID</Label>
            <Input
              value="TTE-12345"
              className="border-2 border-[#de6a40]/30 bg-[#edcda2]/20 h-10 rounded-lg"
              readOnly
            />
          </div>
          <div>
            <Label className="text-[#0f1620] font-semibold mb-2 block text-sm">Email (Non-editable)</Label>
            <Input
              value="singh.inspector@railway.gov.in"
              className="border-2 border-[#b2a992]/30 bg-gray-100 h-10 rounded-lg cursor-not-allowed"
              readOnly
              disabled
            />
          </div>
          <div>
            <Label className="text-[#0f1620] font-semibold mb-2 block text-sm">Phone (Non-editable)</Label>
            <Input
              value="+91 98765 43210"
              className="border-2 border-[#b2a992]/30 bg-gray-100 h-10 rounded-lg cursor-not-allowed"
              readOnly
              disabled
            />
          </div>
        </div>
      </Card>
    </div>
  )

  return (
    <DashboardLayout role="ticket_checking_staff" onNavigate={setActiveSection}>
      <div className="space-y-6">
        {activeSection === "overview" && renderOverview()}
        {activeSection === "pnr" && renderPNRStatus()}
        {activeSection === "chart" && renderViewChart()}
        {activeSection === "verify" && renderTicketVerification()}
        {activeSection === "cancel" && renderCancelTicket()}
        {activeSection === "profile" && renderProfile()}
      </div>
    </DashboardLayout>
  )
}
