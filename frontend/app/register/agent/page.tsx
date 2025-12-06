"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Train, Upload } from "lucide-react"
import { authAPI } from "@/lib/api"

export default function AgentRegisterPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    licenseId: "",
    agencyName: "",
    partnerId: "", // Added partner ID field
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  })
  const [idProof, setIdProof] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match")
      return
    }

    setLoading(true)
    setError("")

    try {
      const data = await authAPI.registerAgent({
        licenseId: formData.licenseId,
        agencyName: formData.agencyName,
        partnerId: formData.partnerId,
        email: formData.email,
        phone: formData.phone,
        password: formData.password,
        idProof: idProof?.name || "",
      })

      // Store user data
      const user = {
        ...data.user,
        email: formData.email,
        role: "agent",
        agencyName: formData.agencyName,
        licenseId: formData.licenseId,
        partnerId: formData.partnerId,
      }

      if (data.token) {
        localStorage.setItem("authToken", data.token)
      }
      localStorage.setItem("user", JSON.stringify(user))

      router.push("/dashboard")
    } catch (error: any) {
      setError(error.message || "Failed to register. Please try again.")
      console.error("Registration error:", error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0f1620] to-[#1e2c3f] flex items-center justify-center p-6">
      <Card className="w-full max-w-2xl bg-white shadow-2xl">
        <div className="p-8">
          <div className="flex items-center gap-3 mb-6">
            <Link href="/">
              <Button variant="ghost" size="icon" className="text-[#0f1620]">
                <ArrowLeft className="w-5 h-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <div className="p-2 bg-[#de6a40] rounded-xl">
                <Train className="w-6 h-6 text-white" />
              </div>
              <h1 className="text-2xl font-bold text-[#0f1620]">Agent Registration</h1>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">{error}</div>
            )}

            <div>
              <Label htmlFor="licenseId">License ID *</Label>
              <Input
                id="licenseId"
                required
                value={formData.licenseId}
                onChange={(e) => setFormData({ ...formData, licenseId: e.target.value })}
                className="mt-1"
                placeholder="Enter your travel agent license ID"
              />
            </div>

            <div>
              <Label htmlFor="agencyName">Agency Name *</Label>
              <Input
                id="agencyName"
                required
                value={formData.agencyName}
                onChange={(e) => setFormData({ ...formData, agencyName: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="partnerId">Partner ID *</Label>
              <Input
                id="partnerId"
                required
                value={formData.partnerId}
                onChange={(e) => setFormData({ ...formData, partnerId: e.target.value })}
                className="mt-1"
                placeholder="Enter your partner ID"
              />
            </div>

            <div>
              <Label htmlFor="email">Email Address *</Label>
              <Input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="phone">Phone Number *</Label>
              <Input
                id="phone"
                type="tel"
                required
                pattern="[0-9]{10}"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="mt-1"
                placeholder="10-digit mobile number"
              />
            </div>

            <div>
              <Label htmlFor="idProof">ID Proof (License/Aadhaar/PAN) *</Label>
              <div className="mt-1 border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-[#de6a40] transition-colors cursor-pointer">
                <input
                  id="idProof"
                  type="file"
                  required
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={(e) => setIdProof(e.target.files?.[0] || null)}
                  className="hidden"
                />
                <label htmlFor="idProof" className="cursor-pointer">
                  <Upload className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p className="text-sm text-gray-600">{idProof ? idProof.name : "Click to upload or drag and drop"}</p>
                  <p className="text-xs text-gray-500 mt-1">PDF, JPG, JPEG or PNG (Max 5MB)</p>
                </label>
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="password">Password *</Label>
                <Input
                  id="password"
                  type="password"
                  required
                  minLength={8}
                  value={formData.password}
                  onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  className="mt-1"
                />
              </div>

              <div>
                <Label htmlFor="confirmPassword">Confirm Password *</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  required
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>

            <div className="flex items-start gap-2 pt-2">
              <input type="checkbox" id="terms" required className="mt-1 accent-[#de6a40]" />
              <Label htmlFor="terms" className="text-sm text-gray-600 cursor-pointer">
                I agree to the Terms of Service and Privacy Policy, and confirm that all provided information is
                accurate
              </Label>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#de6a40] hover:bg-[#85443e] text-white font-semibold disabled:opacity-50"
            >
              {loading ? "Creating Account..." : "Create Agent Account"}
            </Button>

            <p className="text-center text-sm text-gray-600">
              Already have an account?{" "}
              <Link href="/" className="text-[#de6a40] hover:underline font-semibold">
                Sign In
              </Link>
            </p>
          </form>
        </div>
      </Card>
    </div>
  )
}
