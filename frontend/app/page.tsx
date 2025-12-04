"use client"

import type React from "react"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Train, Users, Shield, Info, Clock, Sparkles, Globe, Headphones, Zap, Award, ArrowRight } from "lucide-react"
import { DEFAULT_CREDENTIALS, setUser } from "@/lib/auth"

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<"login" | "register">("login")
  const [showCredentials, setShowCredentials] = useState(false)

  return (
    <div
      className="min-h-screen"
      style={{ background: "linear-gradient(135deg, #edcda2 0%, white 50%, rgba(178, 169, 146, 0.3) 100%)" }}
    >
      <button
        onClick={() => setShowCredentials(!showCredentials)}
        style={{
          background: "linear-gradient(to right, #de6a40, #85443e)",
        }}
        className="fixed top-4 right-4 z-50 px-3 py-2 text-white rounded-xl transition-all shadow-lg hover:scale-105 flex items-center gap-1.5 group border border-white/20"
        title="Show default credentials"
      >
        <Info className="w-4 h-4" />
        <span className="text-xs font-bold">Test Login</span>
      </button>

      {showCredentials && (
        <div
          className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4"
          onClick={() => setShowCredentials(false)}
        >
          <Card
            className="w-full max-w-md bg-white border-2 border-[#de6a40] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-[#0f1620]">Default Login Credentials</h3>
                <button
                  onClick={() => setShowCredentials(false)}
                  className="text-[#778481] hover:text-[#0f1620] text-2xl"
                >
                  ×
                </button>
              </div>
              <div className="space-y-3 text-sm">
                {Object.entries(DEFAULT_CREDENTIALS).map(([role, creds]) => (
                  <div
                    key={role}
                    style={{
                      background: "linear-gradient(to right, rgba(237, 205, 162, 0.3), rgba(178, 169, 146, 0.3))",
                    }}
                    className="p-4 rounded-lg border border-[#de6a40]/30"
                  >
                    <div className="font-semibold text-[#de6a40] mb-2 capitalize">{role.replace(/_/g, " ")}</div>
                    <div className="text-xs space-y-1 text-[#0f1620]">
                      <div>
                        <span className="font-medium">Email:</span> {creds.email}
                      </div>
                      <div>
                        <span className="font-medium">Password:</span> {creds.password}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </Card>
        </div>
      )}

      <section className="relative min-h-screen flex items-center justify-center py-8 px-4 overflow-hidden">
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-10 w-96 h-96 bg-[#de6a40]/20 rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-20 right-10 w-[500px] h-[500px] bg-[#edcda2]/40 rounded-full blur-3xl" />
        </div>

        <div className="w-full max-w-7xl mx-auto relative z-10">
          <div className="grid lg:grid-cols-2 gap-8 items-start">
            <div className="space-y-3">
              <div
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full shadow-xl animate-float border border-white/30"
                style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
              >
                <Sparkles className="w-3.5 h-3.5 text-white" />
                <span className="text-white font-bold text-xs">India's #1 Railway Booking Platform</span>
              </div>

              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <div
                    className="w-12 h-12 rounded-xl flex items-center justify-center shadow-lg"
                    style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
                  >
                    <Train className="w-7 h-7 text-white" />
                  </div>
                  <div>
                    <h1 className="text-3xl lg:text-4xl font-black text-[#0f1620] leading-tight tracking-tight">
                      Welcome to
                    </h1>
                    <span className="gradient-text text-4xl lg:text-5xl font-black">RailYatra</span>
                  </div>
                </div>

                <p className="text-lg text-[#de6a40] font-bold leading-snug">
                  Journey Beyond Boundaries, Travel With Confidence
                </p>

                <p className="text-sm text-[#1e2c3f] leading-relaxed max-w-xl font-medium">
                  Experience seamless railway ticket booking with real-time updates, instant confirmations, and 24/7
                  support.
                </p>
              </div>

              <Card
                className="overflow-hidden shadow-2xl border-4 border-[#de6a40] rounded-2xl group hover:shadow-[0_20px_60px_rgba(222,106,64,0.3)] transition-all"
                style={{ background: "linear-gradient(135deg, white, rgba(237, 205, 162, 0.2))" }}
              >
                <div className="relative">
                  <img
                    src="/images/design-mode/TrainImage.jpg"
                    alt="Modern Train"
                    className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0f1620]/50 via-transparent to-transparent" />
                </div>
              </Card>

              <div className="flex flex-wrap gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#de6a40] rounded-full shadow-md hover:scale-105 transition-all">
                  <Zap className="w-3.5 h-3.5 text-[#de6a40]" />
                  <span className="text-xs font-bold text-[#0f1620]">Lightning Fast</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#de6a40] rounded-full shadow-md hover:scale-105 transition-all">
                  <Shield className="w-3.5 h-3.5 text-[#de6a40]" />
                  <span className="text-xs font-bold text-[#0f1620]">100% Secure</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-white border-2 border-[#de6a40] rounded-full shadow-md hover:scale-105 transition-all">
                  <Award className="w-3.5 h-3.5 text-[#de6a40]" />
                  <span className="text-xs font-bold text-[#0f1620]">Trusted</span>
                </div>
              </div>
            </div>

            <div className="flex items-start justify-center lg:justify-end">
              <Card className="w-full max-w-lg bg-white border-4 border-[#de6a40]/40 shadow-2xl rounded-3xl hover:shadow-[0_20px_60px_rgba(222,106,64,0.2)] transition-all">
                <div className="p-6">
                  <div className="text-center mb-5">
                    <h2 className="text-2xl font-black text-[#0f1620] mb-1">Get Started</h2>
                    <p className="text-[#778481] text-sm font-medium">Sign in or create account</p>
                  </div>

                  <Tabs
                    value={activeTab}
                    onValueChange={(v) => setActiveTab(v as "login" | "register")}
                    className="w-full"
                  >
                    <TabsList className="grid w-full grid-cols-2 mb-5 bg-[#edcda2]/60 p-1.5 rounded-2xl shadow-inner">
                      <TabsTrigger
                        value="login"
                        className="rounded-xl px-4 py-1.5 flex items-center justify-center transition-all data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:font-bold data-[state=inactive]:bg-transparent data-[state=inactive]:text-[#0f1620] text-sm font-semibold"
                        style={{
                          background:
                            activeTab === "login" ? "linear-gradient(to right, #de6a40, #85443e)" : "transparent",
                        }}
                      >
                        Login
                      </TabsTrigger>
                      <TabsTrigger
                        value="register"
                        className="rounded-xl px-4 py-1.5 flex items-center justify-center transition-all data-[state=active]:text-white data-[state=active]:shadow-lg data-[state=active]:font-bold data-[state=inactive]:bg-transparent data-[state=inactive]:text-[#0f1620] text-sm font-semibold"
                        style={{
                          background:
                            activeTab === "register" ? "linear-gradient(to right, #de6a40, #85443e)" : "transparent",
                        }}
                      >
                        Register
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="login">
                      <LoginForm />
                    </TabsContent>

                    <TabsContent value="register">
                      <RegisterForm />
                    </TabsContent>
                  </Tabs>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </section>

      <section
        className="py-16"
        style={{ background: "linear-gradient(180deg, white 0%, rgba(237, 205, 162, 0.1) 50%, white 100%)" }}
      >
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <div
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-white text-xs font-bold mb-6 shadow-lg border border-white/20"
              style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
            >
              <Sparkles className="w-4 h-4" />
              Why Choose RailYatra
            </div>
            <h2 className="text-3xl font-black text-[#0f1620] mb-4">Experience The Difference</h2>
            <p className="text-base text-[#778481] max-w-2xl mx-auto leading-relaxed font-medium">
              We're revolutionizing train travel in India with cutting-edge technology and customer-first approach
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg hover:shadow-xl hover:border-[#de6a40] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #de6a40, #85443e)" }}
              >
                <Clock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">Lightning Fast Booking</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Book your tickets in under 60 seconds with our streamlined booking flow. No queues, no waiting.
              </p>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg hover:shadow-xl hover:border-[#85443e] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #85443e, #778481)" }}
              >
                <Shield className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">Bank-Grade Security</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Your data is protected with military-grade encryption. Book with complete peace of mind.
              </p>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#b2a992]/30 shadow-lg hover:shadow-xl hover:border-[#b2a992] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #b2a992, #867d71)" }}
              >
                <Globe className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">Pan-India Coverage</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Access 8,000+ stations across India. From metros to villages, we connect you everywhere.
              </p>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#778481]/30 shadow-lg hover:shadow-xl hover:border-[#778481] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #778481, #867d71)" }}
              >
                <Users className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">Smart Role Management</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Customized dashboards for passengers, agents, staff, and admins. Perfect experience for everyone.
              </p>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#de6a40]/30 shadow-lg hover:shadow-xl hover:border-[#de6a40] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #de6a40, #b2a992)" }}
              >
                <Train className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">Live Train Tracking</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Real-time GPS tracking, delay alerts, and platform notifications. Stay informed always.
              </p>
            </Card>

            <Card className="p-6 bg-white border-2 border-[#85443e]/30 shadow-lg hover:shadow-xl hover:border-[#85443e] transition-all hover:-translate-y-2 group rounded-2xl">
              <div
                className="p-4 rounded-2xl w-fit mb-4 shadow-lg group-hover:scale-110 transition-transform"
                style={{ background: "linear-gradient(135deg, #85443e, #de6a40)" }}
              >
                <Headphones className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-lg font-bold text-[#0f1620] mb-2">24/7 Expert Support</h3>
              <p className="text-[#778481] leading-relaxed text-sm font-medium">
                Dedicated support team available round the clock. Get help whenever you need it.
              </p>
            </Card>
          </div>
        </div>
      </section>

      <section
        className="py-16 relative overflow-hidden"
        style={{ background: "linear-gradient(to right, #de6a40, #85443e, #de6a40)" }}
      >
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-white rounded-full blur-3xl animate-float" />
          <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-white rounded-full blur-3xl" />
        </div>
        <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
          <h2 className="text-3xl lg:text-4xl font-black text-white mb-6 leading-tight">
            Ready to Start Your Journey?
          </h2>
          <p className="text-white text-base mb-8 leading-relaxed font-medium">
            Join over 10 million travelers who trust RailYatra for their railway booking needs
          </p>
          <Button
            onClick={() => {
              document.querySelector("section")?.scrollIntoView({ behavior: "smooth" })
            }}
            className="bg-white hover:bg-[#edcda2] text-[#0f1620] px-8 py-6 text-base rounded-xl shadow-xl font-bold hover:scale-105 transition-all border-2 border-white/30"
          >
            Get Started Now
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>
        </div>
      </section>

      <footer className="py-8 bg-[#1e2c3f] text-center">
        <p className="text-[#edcda2] text-sm font-medium">
          © 2025 RailYatra. All rights reserved. | Terms of Service | Privacy Policy
        </p>
      </footer>
    </div>
  )
}

function LoginForm() {
  const router = useRouter()
  const [role, setRole] = useState<string>("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault()
    if (!role) {
      alert("Please select your role")
      return
    }

    const user = {
      email,
      role,
      name: email.split("@")[0],
    }
    setUser(user)

    router.push("/dashboard")
  }

  return (
    <form onSubmit={handleLogin} className="space-y-3">
      <div>
        <Label htmlFor="role" className="text-[#0f1620] font-medium text-sm">
          Select Role
        </Label>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="mt-1.5 bg-[#edcda2]/30 border-[#b2a992] text-[#0f1620] h-10">
            <SelectValue placeholder="Choose your role..." />
          </SelectTrigger>
          <SelectContent className="bg-white border-[#b2a992]">
            <SelectItem value="passenger" className="text-[#0f1620] hover:bg-[#edcda2]/50">
              Passenger
            </SelectItem>
            <SelectItem value="agent" className="text-[#0f1620] hover:bg-[#edcda2]/50">
              Agent
            </SelectItem>
            <SelectItem value="railway_staff" className="text-[#0f1620] hover:bg-[#edcda2]/50">
              Railway Staff
            </SelectItem>
            <SelectItem value="ticket_checking_staff" className="text-[#0f1620] hover:bg-[#edcda2]/50">
              Ticket Checking Staff
            </SelectItem>
            <SelectItem value="admin" className="text-[#0f1620] hover:bg-[#edcda2]/50">
              Admin
            </SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div>
        <Label htmlFor="email" className="text-[#0f1620] font-medium text-sm">
          Email Address
        </Label>
        <Input
          id="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="your.email@example.com"
          className="mt-1.5 bg-[#edcda2]/30 border-[#b2a992] text-[#0f1620] placeholder:text-[#778481] h-10"
        />
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <Label htmlFor="password" className="text-[#0f1620] font-medium text-sm">
            Password
          </Label>
          <Link href="/forgot-password" className="text-xs text-[#de6a40] hover:text-[#85443e] font-medium">
            Forgot?
          </Link>
        </div>
        <Input
          id="password"
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="bg-[#edcda2]/30 border-[#b2a992] text-[#0f1620] placeholder:text-[#778481] h-10"
        />
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="remember" className="accent-[#de6a40]" />
        <Label htmlFor="remember" className="text-xs text-[#778481] cursor-pointer">
          Remember Me
        </Label>
      </div>

      <Button
        type="submit"
        style={{ background: "linear-gradient(to right, #de6a40, #85443e)" }}
        className="w-full hover:opacity-90 text-white font-semibold shadow-md h-10 mt-4"
      >
        Sign In
      </Button>

      <p className="text-xs text-center text-[#778481] mt-3">By continuing, you agree to our Terms & Privacy Policy</p>
    </form>
  )
}

function RegisterForm() {
  return (
    <div className="space-y-3">
      <p className="text-[#778481] text-sm mb-3">Choose your account type:</p>

      <Link href="/register/passenger">
        <Button
          variant="outline"
          className="w-full justify-start gap-3 bg-[#edcda2]/30 border-2 border-[#b2a992] hover:bg-[#edcda2] text-[#0f1620] h-auto py-3"
        >
          <Users className="w-4 h-4 text-[#de6a40]" />
          <div className="text-left">
            <div className="font-semibold text-sm">Register as Passenger</div>
            <div className="text-xs text-[#778481]">Book tickets for yourself</div>
          </div>
        </Button>
      </Link>

      <Link href="/register/agent">
        <Button
          variant="outline"
          className="w-full justify-start gap-3 bg-[#edcda2]/30 border-2 border-[#b2a992] hover:bg-[#edcda2] text-[#0f1620] h-auto py-3"
        >
          <Shield className="w-4 h-4 text-[#de6a40]" />
          <div className="text-left">
            <div className="font-semibold text-sm">Register as Agent</div>
            <div className="text-xs text-[#778481]">Book tickets for customers</div>
          </div>
        </Button>
      </Link>
    </div>
  )
}
