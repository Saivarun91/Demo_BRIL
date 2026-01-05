"use client"

import { useState } from "react"
import { Play, User, Mail, AlertCircle, CheckCircle2, Loader2, X, AlertTriangle, MailCheck } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { api } from "@/lib/api"

export function DetectionInterface() {
  const [mode, setMode] = useState(null)
  const [isDetecting, setIsDetecting] = useState(false)
  const [email, setEmail] = useState("")
  const [coords, setCoords] = useState({ x: "", y: "", z: "" })
  const [results, setResults] = useState(null)
  const [status, setStatus] = useState("idle")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState(null)

  const handleStartDetection = (selectedMode) => {
    setMode(selectedMode)
    setIsDetecting(true)
    setStatus("idle")
    setResults(null)
    setError(null)
    setCoords({ x: "", y: "", z: "" })
    setEmail("")
  }

  const validateInputs = () => {
    if (!email || !email.trim()) {
      setError("Please enter a valid email address")
      return false
    }

    if (mode === "manual") {
      if (!coords.x || !coords.y || !coords.z) {
        setError("Please enter all coordinate values (X, Y, Z)")
        return false
      }

      const x = parseFloat(coords.x)
      const y = parseFloat(coords.y)
      const z = parseFloat(coords.z)

      if (isNaN(x) || isNaN(y) || isNaN(z)) {
        setError("All coordinates must be valid numbers")
        return false
      }
    }

    return true
  }

  const handleCheck = async () => {
    setError(null)
    setResults(null)

    if (!validateInputs()) {
      return
    }

    setIsLoading(true)
    setStatus("analyzing")

    try {
      let response

      if (mode === "manual") {
        response = await api.checkManual({
          xavg: parseFloat(coords.x),
          yavg: parseFloat(coords.y),
          zavg: parseFloat(coords.z),
          email: email.trim(),
        })
      } else if (mode === "random") {
        response = await api.checkRandom(email.trim())
        // Update coords with random values from response
        if (response.features) {
          setCoords({
            x: response.features.xavg.toString(),
            y: response.features.yavg.toString(),
            z: response.features.zavg.toString(),
          })
        }
      }

      setResults(response)
      setStatus("completed")
    } catch (err) {
      setError(err.message || "An error occurred while checking status")
      setStatus("error")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-1 gap-6 max-w-2xl mx-auto">
        <Card className="transition-all duration-300 hover:shadow-lg">
          <CardHeader>
            <CardTitle>Detection Control</CardTitle>
            <CardDescription>Select a detection mode to begin monitoring for fall events.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {!isDetecting ? (
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  className="flex-1 h-24 text-lg bg-transparent transition-all duration-300 hover:bg-primary/10 hover:border-primary hover:scale-105"
                  variant="outline"
                  onClick={() => handleStartDetection("manual")}
                >
                  <div className="flex flex-col items-center gap-2">
                    <User className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                    Manual Detection
                  </div>
                </Button>
                <Button 
                  className="flex-1 h-24 text-lg transition-all duration-300 hover:scale-105 hover:shadow-md" 
                  onClick={() => handleStartDetection("random")}
                >
                  <div className="flex flex-col items-center gap-2">
                    <Play className="h-6 w-6 transition-transform duration-300 group-hover:scale-110" />
                    Random Detection
                  </div>
                </Button>
              </div>
            ) : (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="x-coord">X-Coordinate</Label>
                    <Input
                      id="x-coord"
                      placeholder={mode === "random" ? "Auto-generated" : "Enter X value"}
                      value={coords.x}
                      readOnly={mode === "random"}
                      onChange={(e) => setCoords({ ...coords, x: e.target.value })}
                      className="transition-all duration-200 focus:ring-2 focus:ring-primary"
                      disabled={mode === "random"}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="y-coord">Y-Coordinate</Label>
                    <Input
                      id="y-coord"
                      placeholder={mode === "random" ? "Auto-generated" : "Enter Y value"}
                      value={coords.y}
                      readOnly={mode === "random"}
                      onChange={(e) => setCoords({ ...coords, y: e.target.value })}
                      className="transition-all duration-200 focus:ring-2 focus:ring-primary"
                      disabled={mode === "random"}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="z-coord">Z-Coordinate</Label>
                    <Input
                      id="z-coord"
                      placeholder={mode === "random" ? "Auto-generated" : "Enter Z value"}
                      value={coords.z}
                      readOnly={mode === "random"}
                      onChange={(e) => setCoords({ ...coords, z: e.target.value })}
                      className="transition-all duration-200 focus:ring-2 focus:ring-primary"
                      disabled={mode === "random"}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="caretaker-email">Caretaker Email ID</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="caretaker-email"
                      placeholder="email@example.com"
                      className="pl-10 transition-all duration-200 focus:ring-2 focus:ring-primary"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      type="email"
                    />
                  </div>
                </div>

                {error && (
                  <Alert variant="destructive" className="animate-in fade-in slide-in-from-top-2">
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>Error</AlertTitle>
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}

                <div className="flex gap-4">
                  <Button 
                    className="flex-1 transition-all duration-300 hover:scale-105 hover:shadow-md" 
                    onClick={handleCheck}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      "Check Status"
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsDetecting(false)
                      setResults(null)
                      setMode(null)
                      setError(null)
                      setStatus("idle")
                    }}
                    className="transition-all duration-300 hover:scale-105"
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className={`transition-all duration-300 ${isDetecting ? "border-emerald-500/50 bg-emerald-50/50 dark:bg-emerald-950/20" : ""} hover:shadow-md`}>
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div
                className={`h-3 w-3 rounded-full transition-all duration-300 ${isDetecting ? "bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50" : "bg-slate-300"}`}
              />
              <span className="font-semibold">{isDetecting ? "Monitoring Active" : "System Standby"}</span>
            </div>
          </CardContent>
        </Card>

        {results && (
          <Card className={`animate-in fade-in slide-in-from-bottom-4 transition-all duration-300 hover:shadow-lg ${
            results.status === "ALERT" 
              ? "border-red-500/50 bg-red-50/50 dark:bg-red-950/20" 
              : "border-green-500/50 bg-green-50/50 dark:bg-green-950/20"
          }`}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  {results.status === "ALERT" ? (
                    <>
                      <AlertTriangle className="h-5 w-5 text-red-500" />
                      Anomaly Detected
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="h-5 w-5 text-green-500" />
                      Normal Activity
                    </>
                  )}
                </CardTitle>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setResults(null)}
                  className="h-8 w-8 p-0 hover:bg-destructive/10"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <p className={`text-lg font-semibold ${
                    results.status === "ALERT" ? "text-red-600 dark:text-red-400" : "text-green-600 dark:text-green-400"
                  }`}>
                    {results.status}
                  </p>
                </div>
                <div className="space-y-1">
                  <p className="text-sm font-medium text-muted-foreground">Severity</p>
                  <p className="text-lg font-semibold">{results.severity?.toFixed(4) || "N/A"}</p>
                </div>
              </div>

              {results.features && (
                <div className="space-y-2 pt-2 border-t">
                  <p className="text-sm font-medium text-muted-foreground">Sensor Features</p>
                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">X-Avg:</span>
                      <span className="font-medium">{results.features.xavg?.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Y-Avg:</span>
                      <span className="font-medium">{results.features.yavg?.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Z-Avg:</span>
                      <span className="font-medium">{results.features.zavg?.toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Resultant:</span>
                      <span className="font-medium">{results.features.resultant?.toFixed(4)}</span>
                    </div>
                  </div>
                </div>
              )}

              {results.message && (
                <div className="pt-2 border-t">
                  <p className="text-sm text-muted-foreground">{results.message}</p>
                </div>
              )}

              {results.email_sent !== undefined && (
                <div className={`flex items-center gap-2 pt-2 border-t ${
                  results.email_sent ? "text-green-600 dark:text-green-400" : "text-amber-600 dark:text-amber-400"
                }`}>
                  {results.email_sent ? (
                    <>
                      <MailCheck className="h-4 w-4" />
                      <span className="text-sm font-medium">Email alert sent successfully</span>
                    </>
                  ) : (
                    <>
                      <AlertCircle className="h-4 w-4" />
                      <span className="text-sm font-medium">{results.email_message || "Email alert failed"}</span>
                    </>
                  )}
                </div>
              )}

              {results.email_recipients && (
                <div className="pt-2 border-t">
                  <p className="text-xs text-muted-foreground">
                    Sent to: {Array.isArray(results.email_recipients) ? results.email_recipients.join(", ") : results.email_recipients}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}
