"use client"

import type React from "react"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import {
  Train,
  Home,
  Ticket,
  Search,
  History,
  BarChart3,
  LogOut,
  Menu,
  X,
  Bell,
  CalendarDays,
  Edit,
  XCircle,
  User,
  CheckCircle,
} from "lucide-react"
import { logout } from "@/lib/auth"

interface DashboardLayoutProps {
  children: React.ReactNode
  role: "passenger" | "agent" | "railway_staff" | "ticket_checking_staff" | "admin"
  onNavigate?: (section: string) => void
}

export default function DashboardLayout({ children, role, onNavigate }: DashboardLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [activeSection, setActiveSection] = useState("overview")
  const router = useRouter()

  const handleLogout = () => {
    logout()
    router.push("/")
  }

  const handleNavigation = (section: string) => {
    setActiveSection(section)
    if (onNavigate) {
      onNavigate(section)
    }
    setSidebarOpen(false)
  }

  const getNavigationItems = () => {
    switch (role) {
      case "passenger":
        return [
          { name: "Overview", icon: Home, section: "overview" },
          { name: "Book Ticket", icon: Ticket, section: "book" },
          { name: "PNR Status", icon: Search, section: "pnr" },
          { name: "Cancel Ticket", icon: XCircle, section: "cancel" },
          { name: "My Bookings", icon: History, section: "history" },
          { name: "View Chart", icon: CalendarDays, section: "chart" },
          { name: "Profile", icon: User, section: "profile" },
        ]
      case "agent":
        return [
          { name: "Overview", icon: Home, section: "overview" },
          { name: "Book Ticket", icon: Ticket, section: "book" },
          { name: "PNR Status", icon: Search, section: "bookings" },
          { name: "Cancel Ticket", icon: XCircle, section: "cancel" },
          { name: "My Bookings", icon: History, section: "history" },
          { name: "View Chart", icon: CalendarDays, section: "chart" },
          { name: "Profile", icon: User, section: "profile" },
        ]
      case "railway_staff":
        return [
          { name: "Overview", icon: Home, section: "overview" },
          { name: "Train Management", icon: Train, section: "train-management" },
          { name: "Schedule & Fare Update", icon: Edit, section: "schedule-fare" },
          { name: "Cancel Train", icon: XCircle, section: "cancel-train" },
          { name: "Notifications", icon: Bell, section: "notifications" },
          { name: "Profile", icon: User, section: "profile" },
        ]
      case "ticket_checking_staff":
        return [
          { name: "Overview", icon: Home, section: "overview" },
          { name: "PNR Status", icon: Search, section: "pnr" },
          { name: "View Chart", icon: CalendarDays, section: "chart" },
          { name: "Ticket Verification", icon: CheckCircle, section: "verify" },
          { name: "Cancel Ticket", icon: XCircle, section: "cancel" },
          { name: "Profile", icon: User, section: "profile" },
        ]
      case "admin":
        return [
          { name: "Overview", icon: Home, section: "overview" },
          { name: "Train Management", icon: Train, section: "train-management" },
          { name: "Schedule & Fare Update", icon: Edit, section: "schedule-fare" },
          { name: "Cancel Train", icon: XCircle, section: "cancel-train" },
          { name: "Analytics & Reports", icon: BarChart3, section: "analytics" },
          { name: "Notifications", icon: Bell, section: "notifications" },
          { name: "Profile", icon: User, section: "profile" },
        ]
      default:
        return [{ name: "Overview", icon: Home, section: "overview" }]
    }
  }

  const navigationItems = getNavigationItems()

  const getUserName = () => {
    switch (role) {
      case "passenger":
        return "John Doe"
      case "agent":
        return "Agent Smith"
      case "railway_staff":
        return "Staff Kumar"
      case "ticket_checking_staff":
        return "Inspector Singh"
      case "admin":
        return "Admin Manager"
      default:
        return "User"
    }
  }

  const getRoleTagline = () => {
    switch (role) {
      case "passenger":
        return "Manage your bookings and travel plans"
      case "agent":
        return "Book tickets and manage customers efficiently"
      case "railway_staff":
        return "Manage trains, routes, and railway operations"
      case "ticket_checking_staff":
        return "Verify tickets and manage violations"
      case "admin":
        return "System-wide analytics and management control"
      default:
        return ""
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#edcda2]/20 via-white to-[#b2a992]/10">
      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <aside
        className={`fixed top-0 left-0 h-full bg-gradient-to-b from-white to-[#edcda2]/30 border-r-4 border-[#de6a40]/30 text-[#0f1620] w-64 z-50 transform transition-transform duration-300 shadow-2xl ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        } lg:translate-x-0`}
      >
        <div className="p-6 border-b-4 border-[#de6a40]/30 bg-gradient-to-r from-[#de6a40] to-[#85443e]">
          <div className="flex items-center gap-3">
            <div className="p-3 bg-white rounded-2xl shadow-lg">
              <Train className="w-7 h-7 text-[#de6a40]" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white">RailYatra</h1>
              <p className="text-xs text-white/90 capitalize font-bold">{role.replace("_", " ")}</p>
            </div>
          </div>
        </div>

        <nav className="p-4 space-y-2 flex-1 overflow-y-auto">
          {navigationItems.map((item) => (
            <Button
              key={item.name}
              variant="ghost"
              className={`w-full justify-start rounded-2xl transition-all font-bold group shadow-sm hover:shadow-lg ${
                activeSection === item.section
                  ? "bg-gradient-to-r from-[#de6a40] to-[#85443e] text-white"
                  : "text-[#0f1620] hover:bg-gradient-to-r hover:from-[#de6a40] hover:to-[#85443e] hover:text-white"
              }`}
              onClick={() => handleNavigation(item.section)}
            >
              <item.icon className="w-5 h-5 mr-3 group-hover:scale-125 transition-transform" />
              {item.name}
            </Button>
          ))}
        </nav>

        <div className="p-4 border-t-4 border-[#de6a40]/30">
          <Button
            variant="ghost"
            className="w-full justify-start text-[#0f1620] hover:bg-red-500 hover:text-white rounded-2xl transition-all font-bold shadow-sm hover:shadow-lg"
            onClick={handleLogout}
          >
            <LogOut className="w-5 h-5 mr-3" />
            Logout
          </Button>
        </div>
      </aside>

      <div className="lg:ml-64">
        <header className="bg-[#edcda2]/10 backdrop-blur-md border-b-4 border-[#de6a40]/30 sticky top-0 z-30 shadow-lg">
          <div className="flex items-center justify-between p-4">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-[#0f1620] hover:bg-[#edcda2] rounded-xl"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              {sidebarOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>

            <div className="hidden lg:block">
              <h2 className="text-lg font-bold text-[#0f1620]">
                Welcome, <span className="text-[#de6a40]">{getUserName()}</span>
              </h2>
              <p className="text-xs text-[#778481] font-medium mt-0.5">{getRoleTagline()}</p>
            </div>

            <div className="flex items-center gap-4 ml-auto">
              <Button variant="ghost" size="icon" className="relative text-[#0f1620] hover:bg-[#edcda2]/50 rounded-xl">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-[#de6a40] rounded-full border-2 border-white" />
              </Button>
              <div className="flex items-center gap-2">
                <div className="w-11 h-11 bg-gradient-to-br from-[#de6a40] to-[#85443e] rounded-full flex items-center justify-center text-white font-black shadow-lg border-3 border-white">
                  {role[0].toUpperCase()}
                </div>
              </div>
            </div>
          </div>
        </header>

        <main className="p-6">{children}</main>
      </div>
    </div>
  )
}
