"use client"

import { useEffect, useState } from "react"
import { getUser } from "@/lib/auth"
import PassengerDashboard from "@/components/dashboards/PassengerDashboard"
import AgentDashboard from "@/components/dashboards/AgentDashboard"
import RailwayStaffDashboard from "@/components/dashboards/RailwayStaffDashboard"
import TicketCheckingStaffDashboard from "@/components/dashboards/TicketCheckingStaffDashboard"
import AdminDashboard from "@/components/dashboards/AdminDashboard"

export default function DashboardPage() {
  const [userRole, setUserRole] = useState<string>("passenger")

  useEffect(() => {
    const user = getUser()
    if (user) {userRole
      setUserRole(user.role)
    }
  }, [])

  const renderDashboard = () => {
    switch (userRole) {
      case "passenger":
        return <PassengerDashboard />
      case "agent":
        return <AgentDashboard />
      case "railway_staff":
        return <RailwayStaffDashboard />
      case "ticket_checking_staff":
        return <TicketCheckingStaffDashboard />
      case "admin":
        return <AdminDashboard />
      default:
        return <PassengerDashboard />
    }
  }

  return <>{renderDashboard()}</>
}
