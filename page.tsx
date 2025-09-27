"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { Progress } from "@/components/ui/progress"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { motion, AnimatePresence } from "framer-motion"
import { ChevronLeft, ChevronRight, Wallet, Trophy, Users, Gem, CheckCircle, AlertCircle } from "lucide-react"
import Image from "next/image"

const FloatingBubbles = () => {
  const bubbles = Array.from({ length: 15 }, (_, i) => ({
    id: i,
    size: Math.random() * 60 + 20,
    x: Math.random() * 100,
    delay: Math.random() * 5,
    duration: Math.random() * 10 + 15,
    opacity: Math.random() * 0.3 + 0.1,
  }))

  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden">
      {bubbles.map((bubble) => (
        <motion.div
          key={bubble.id}
          className="absolute rounded-full bg-gradient-to-br from-emerald-400/20 to-emerald-600/10 backdrop-blur-sm"
          style={{
            width: bubble.size,
            height: bubble.size,
            left: `${bubble.x}%`,
            opacity: bubble.opacity,
          }}
          initial={{ y: "100vh", rotate: 0 }}
          animate={{
            y: "-100vh",
            rotate: 360,
            x: [0, 50, -50, 0],
          }}
          transition={{
            duration: bubble.duration,
            delay: bubble.delay,
            repeat: Number.POSITIVE_INFINITY,
            ease: "linear",
            x: {
              duration: bubble.duration / 2,
              repeat: Number.POSITIVE_INFINITY,
              repeatType: "reverse",
              ease: "easeInOut",
            },
          }}
        />
      ))}
    </div>
  )
}

export default function TrustDashboard() {
  const [step, setStep] = useState(1)
  const [address, setAddress] = useState("")
  const [points, setPoints] = useState("")
  const [selectedRoles, setSelectedRoles] = useState([])
  const [relics, setRelics] = useState({ common: 0, rare: 0, epic: 0, legendary: 0, ancient: 0, mystic: 0 })
  const [errors, setErrors] = useState({})
  const [isDialogOpen, setIsDialogOpen] = useState(false)

  const rolesList = [
    { name: "INQUIRER", trust: 25, color: "text-blue-400" },
    { name: "WANDERER", trust: 50, color: "text-green-400" },
    { name: "TRAVELER", trust: 75, color: "text-yellow-400" },
    { name: "DISCIPLE", trust: 100, color: "text-orange-400" },
    { name: "ENCHANTER", trust: 150, color: "text-purple-400" },
    { name: "ILLUMINATED", trust: 200, color: "text-pink-400" },
    { name: "CONSCIOUS", trust: 300, color: "text-red-400" },
    { name: "ORACLE", trust: 500, color: "text-emerald-400" },
  ]

  const relicTypes = [
    { name: "common", multiplier: 0.1, color: "text-gray-400", icon: "⚪" },
    { name: "rare", multiplier: 0.2, color: "text-blue-400", icon: "🔵" },
    { name: "epic", multiplier: 0.3, color: "text-purple-400", icon: "🟣" },
    { name: "legendary", multiplier: 0.4, color: "text-orange-400", icon: "🟠" },
    { name: "ancient", multiplier: 0.5, color: "text-red-400", icon: "🔴" },
    { name: "mystic", multiplier: 0.6, color: "text-emerald-400", icon: "🟢" },
  ]

  // Load saved data on mount
  useEffect(() => {
    const savedData = localStorage.getItem("trust-dashboard-data")
    if (savedData) {
      const data = JSON.parse(savedData)
      setAddress(data.address || "")
      setPoints(data.points || "")
      setSelectedRoles(data.selectedRoles || [])
      setRelics(data.relics || { common: 0, rare: 0, epic: 0, legendary: 0, ancient: 0, mystic: 0 })
    }
  }, [])

  // Save data whenever state changes
  useEffect(() => {
    const data = { address, points, selectedRoles, relics }
    localStorage.setItem("trust-dashboard-data", JSON.stringify(data))
  }, [address, points, selectedRoles, relics])

  const validateStep = (currentStep) => {
    const newErrors = {}

    switch (currentStep) {
      case 1:
        if (!address) {
          newErrors.address = "Wallet address is required"
        } else if (!address.startsWith("0x") || address.length !== 42) {
          newErrors.address = "Please enter a valid Ethereum address"
        }
        break
      case 2:
        if (!points) {
          newErrors.points = "IQ Points are required"
        } else if (Number.parseInt(points) < 0) {
          newErrors.points = "IQ Points must be positive"
        }
        break
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const nextStep = () => {
    if (validateStep(step)) {
      setStep(step + 1)
    }
  }

  const prevStep = () => {
    setStep(step - 1)
    setErrors({})
  }

  const toggleRole = (role) => {
    if (selectedRoles.includes(role)) {
      setSelectedRoles(selectedRoles.filter((r) => r !== role))
    } else {
      setSelectedRoles([...selectedRoles, role])
    }
  }

  const calculateMultiplier = () => {
    return 1 + relicTypes.reduce((sum, relic) => sum + relics[relic.name] * relic.multiplier, 0)
  }

  const calculateAllocation = () => {
    const base = Number.parseInt(points || 0)
    const roleBonus = selectedRoles.reduce((sum, role) => {
      const r = rolesList.find((r) => r.name === role)
      return sum + (r ? r.trust : 0)
    }, 0)
    return Math.floor((base + roleBonus) * calculateMultiplier())
  }

  const getStepIcon = (stepNumber) => {
    switch (stepNumber) {
      case 1:
        return <Wallet className="w-5 h-5" />
      case 2:
        return <Trophy className="w-5 h-5" />
      case 3:
        return <Users className="w-5 h-5" />
      case 4:
        return <Gem className="w-5 h-5" />
      default:
        return <CheckCircle className="w-5 h-5" />
    }
  }

  const progress = (step / 5) * 100

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-emerald-950 text-white relative">
      <FloatingBubbles />

      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <header className="text-center mb-8">
          <motion.div
            className="flex justify-center mb-6"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <Image src="/intuition-logo.svg" alt="Intuition" width={200} height={60} className="h-12 w-auto" />
          </motion.div>
          <motion.h1
            className="text-4xl md:text-5xl font-bold text-emerald-400 mb-2"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            $TRUST Allocation
          </motion.h1>
          <motion.p
            className="text-slate-400 text-lg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.2 }}
          >
            Calculate your token allocation based on your contributions
          </motion.p>
        </header>

        {/* Progress Bar */}
        <div className="max-w-2xl mx-auto mb-8">
          <div className="flex justify-between items-center mb-4">
            {[1, 2, 3, 4, 5].map((stepNum) => (
              <div key={stepNum} className="flex flex-col items-center">
                <div
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    stepNum <= step ? "bg-emerald-500 border-emerald-500 text-white" : "border-slate-600 text-slate-400"
                  }`}
                >
                  {stepNum < step ? <CheckCircle className="w-5 h-5" /> : getStepIcon(stepNum)}
                </div>
                <span className="text-xs mt-2 text-slate-400">{stepNum === 5 ? "Complete" : `Step ${stepNum}`}</span>
              </div>
            ))}
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Main Card */}
        <div className="max-w-md mx-auto">
          <Card className="shadow-2xl rounded-2xl bg-slate-900/80 border border-slate-700 backdrop-blur-sm">
            <CardContent className="p-8">
              <AnimatePresence mode="wait">
                {/* Step 1: Address */}
                {step === 1 && (
                  <motion.div
                    key="step1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center">
                      <Wallet className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-emerald-400 mb-2">Welcome, INTUIT</h2>
                      <motion.p
                        className="text-slate-300"
                        animate={{ opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 2, repeat: Number.POSITIVE_INFINITY }}
                      >
                        Enter your wallet address to begin
                      </motion.p>
                    </div>

                    <div className="space-y-2">
                      <Input
                        placeholder="0x..."
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400 h-12"
                      />
                      {errors.address && (
                        <Alert className="border-red-500/50 bg-red-500/10">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription className="text-red-400">{errors.address}</AlertDescription>
                        </Alert>
                      )}
                    </div>

                    <Button
                      className="w-full bg-emerald-500 hover:bg-emerald-600 h-12 text-lg font-semibold"
                      onClick={nextStep}
                    >
                      Continue <ChevronRight className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                )}

                {/* Step 2: IQ Points */}
                {step === 2 && (
                  <motion.div
                    key="step2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center">
                      <Trophy className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-emerald-400 mb-2">IQ Points</h2>
                      <p className="text-slate-300">How many IQ Points do you have?</p>
                    </div>

                    <div className="space-y-2">
                      <Input
                        type="number"
                        placeholder="e.g. 1000"
                        value={points}
                        onChange={(e) => setPoints(e.target.value)}
                        className="bg-slate-800/50 border-slate-600 text-white placeholder:text-slate-400 h-12 text-center text-xl"
                      />
                      {errors.points && (
                        <Alert className="border-red-500/50 bg-red-500/10">
                          <AlertCircle className="h-4 w-4" />
                          <AlertDescription className="text-red-400">{errors.points}</AlertDescription>
                        </Alert>
                      )}
                    </div>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800 h-12 bg-transparent"
                        onClick={prevStep}
                      >
                        <ChevronLeft className="w-5 h-5 mr-2" /> Back
                      </Button>
                      <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 h-12" onClick={nextStep}>
                        Continue <ChevronRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: Discord Roles */}
                {step === 3 && (
                  <motion.div
                    key="step3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center">
                      <Users className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-emerald-400 mb-2">Discord Roles</h2>
                      <p className="text-slate-300">Select your Discord roles for bonus trust</p>
                    </div>

                    <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-emerald-500 hover:bg-emerald-600 h-12">
                          {selectedRoles.length > 0
                            ? `${selectedRoles.length} Role${selectedRoles.length > 1 ? "s" : ""} Selected`
                            : "Select Roles"}
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border border-slate-700 text-white max-w-md">
                        <DialogHeader>
                          <DialogTitle className="text-emerald-400 text-xl">Available Roles</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 mt-4 max-h-96 overflow-y-auto">
                          {rolesList.map((role) => (
                            <div
                              key={role.name}
                              className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <Checkbox
                                  checked={selectedRoles.includes(role.name)}
                                  onCheckedChange={() => toggleRole(role.name)}
                                />
                                <span className={`font-medium ${role.color}`}>{role.name}</span>
                              </div>
                              <span className="text-emerald-400 font-bold text-sm">+{role.trust}</span>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                          <div className="text-sm text-slate-400">Total bonus from roles:</div>
                          <div className="text-lg font-bold text-emerald-400">
                            {selectedRoles.reduce((sum, role) => {
                              const r = rolesList.find((r) => r.name === role)
                              return sum + (r ? r.trust : 0)
                            }, 0)}{" "}
                            TRUST
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800 h-12 bg-transparent"
                        onClick={prevStep}
                      >
                        <ChevronLeft className="w-5 h-5 mr-2" /> Back
                      </Button>
                      <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 h-12" onClick={nextStep}>
                        Continue <ChevronRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Relics */}
                {step === 4 && (
                  <motion.div
                    key="step4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div className="text-center">
                      <Gem className="w-12 h-12 text-emerald-400 mx-auto mb-4" />
                      <h2 className="text-2xl font-bold text-emerald-400 mb-2">Relics</h2>
                      <p className="text-slate-300">Enter your relic collection for multipliers</p>
                    </div>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="w-full bg-emerald-500 hover:bg-emerald-600 h-12">
                          Configure Relics ({calculateMultiplier().toFixed(1)}x multiplier)
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="bg-slate-900 border border-slate-700 text-white max-w-md">
                        <DialogHeader>
                          <DialogTitle className="text-emerald-400 text-xl">Your Relics</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4 mt-4 max-h-96 overflow-y-auto">
                          {relicTypes.map((relic) => (
                            <div
                              key={relic.name}
                              className="flex items-center justify-between p-3 rounded-lg hover:bg-slate-800 transition-colors"
                            >
                              <div className="flex items-center space-x-3">
                                <span className="text-xl">{relic.icon}</span>
                                <span className={`capitalize font-bold ${relic.color}`}>{relic.name}</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <Input
                                  type="number"
                                  min="0"
                                  value={relics[relic.name]}
                                  onChange={(e) => setRelics({ ...relics, [relic.name]: Number(e.target.value) })}
                                  className="w-20 bg-slate-800 border-slate-600 text-white text-center"
                                />
                                <span className="text-emerald-400 text-xs">+{relic.multiplier}x</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mt-4 p-3 bg-slate-800 rounded-lg">
                          <div className="text-sm text-slate-400">Total multiplier:</div>
                          <div className="text-lg font-bold text-emerald-400">{calculateMultiplier().toFixed(1)}x</div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <div className="flex gap-3">
                      <Button
                        variant="outline"
                        className="flex-1 border-slate-600 text-slate-300 hover:bg-slate-800 h-12 bg-transparent"
                        onClick={prevStep}
                      >
                        <ChevronLeft className="w-5 h-5 mr-2" /> Back
                      </Button>
                      <Button className="flex-1 bg-emerald-500 hover:bg-emerald-600 h-12" onClick={nextStep}>
                        Calculate <ChevronRight className="w-5 h-5 ml-2" />
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Final Results */}
                {step === 5 && (
                  <motion.div
                    key="step5"
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="space-y-6 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: "spring" }}
                    >
                      <CheckCircle className="w-16 h-16 text-emerald-400 mx-auto mb-4" />
                    </motion.div>

                    <h2 className="text-2xl font-bold text-emerald-400">Allocation Complete!</h2>

                    <div className="bg-slate-800/50 rounded-xl p-6 space-y-4">
                      <div className="text-slate-300">Your total $TRUST allocation:</div>
                      <motion.div
                        className="text-5xl font-extrabold text-emerald-400"
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.4, type: "spring" }}
                      >
                        {calculateAllocation().toLocaleString()}
                      </motion.div>

                      <div className="text-sm text-slate-400 space-y-1">
                        <div>Base IQ Points: {Number.parseInt(points || 0).toLocaleString()}</div>
                        <div>
                          Role Bonus: +
                          {selectedRoles.reduce((sum, role) => {
                            const r = rolesList.find((r) => r.name === role)
                            return sum + (r ? r.trust : 0)
                          }, 0)}
                        </div>
                        <div>Relic Multiplier: {calculateMultiplier().toFixed(1)}x</div>
                      </div>
                    </div>

                    <Button
                      variant="outline"
                      className="w-full border-slate-600 text-slate-300 hover:bg-slate-800 h-12 bg-transparent"
                      onClick={() => {
                        setStep(1)
                        setAddress("")
                        setPoints("")
                        setSelectedRoles([])
                        setRelics({ common: 0, rare: 0, epic: 0, legendary: 0, ancient: 0, mystic: 0 })
                        localStorage.removeItem("trust-dashboard-data")
                      }}
                    >
                      Start New Calculation
                    </Button>
                  </motion.div>
                )}
              </AnimatePresence>
            </CardContent>
          </Card>
        </div>
      </div>
      <div className="fixed bottom-4 left-4 z-20">
        <a
          href="https://x.com/xybersam"
          target="_blank"
          rel="noopener noreferrer"
          className="text-slate-400 hover:text-emerald-400 text-sm transition-colors duration-200 flex items-center gap-1"
        >
          created by xybersam
        </a>
      </div>
    </div>
  )
}
