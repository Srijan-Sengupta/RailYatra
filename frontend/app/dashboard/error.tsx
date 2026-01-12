"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { getUser } from "@/lib/auth"
import PassengerDashboard from "@/components/dashboards/PassengerDashboard"
import AgentDashboard from "@/components/dashboards/AgentDashboard"
import RailwayStaffDashboard from "@/components/dashboards/RailwayStaffDashboard"
import TicketCheckingStaffDashboard from "@/components/dashboards/TicketCheckingStaffDashboard"
import AdminDashboard from "@/components/dashboards/AdminDashboard"

export default function DashboardError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  const router = useRouter()
  const user = getUser()

  useEffect(() => {
    // Log the error but don't expose it to the user
    console.log("Dashboard error caught:", error.message)
  }, [error])

  useEffect(() => {
    if (!user) {
      router.push("/")
    }
  }, [user, router])

  if (!user) {
    return <div className="min-h-screen flex items-center justify-center">Redirecting...</div>
  }

  const normalizedRole = user.role.toLowerCase()

  const renderDashboard = () => {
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

  return <>{renderDashboard()}</>
}
