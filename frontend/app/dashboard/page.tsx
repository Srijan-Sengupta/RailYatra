"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { getUser } from "@/lib/auth"
import PassengerDashboard from "@/components/dashboards/PassengerDashboard"
import AgentDashboard from "@/components/dashboards/AgentDashboard"
import RailwayStaffDashboard from "@/components/dashboards/RailwayStaffDashboard"
import TicketCheckingStaffDashboard from "@/components/dashboards/TicketCheckingStaffDashboard"
import AdminDashboard from "@/components/dashboards/AdminDashboard"

export default function DashboardPage() {
  const [userRole, setUserRole] = useState<string>("passenger")
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()

  useEffect(() => {
    const user = getUser()
    if (!user) {
      router.push("/")
      return
    }
    setUserRole(user.role)
    setIsLoading(false)
  }, [router])

  const renderDashboard = () => {
    const normalizedRole = userRole.toLowerCase()

    switch (normalizedRole) {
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

  if (isLoading) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>
  }

  return <>{renderDashboard()}</>
}
