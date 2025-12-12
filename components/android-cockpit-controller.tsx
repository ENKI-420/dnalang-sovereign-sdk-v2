"use client"

import { useState, useEffect, useCallback, useRef } from "react"
import { Card } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Progress } from "@/components/ui/progress"
import { Switch } from "@/components/ui/switch"
import { Slider } from "@/components/ui/slider"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import {
  Smartphone,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  BatteryLow,
  BatteryMedium,
  BatteryFull,
  Bluetooth,
  BluetoothOff,
  Compass,
  Navigation,
  Move,
  RotateCcw,
  Vibrate,
  Volume2,
  VolumeX,
  Sun,
  Moon,
  Fingerprint,
  Camera,
  Mic,
  MicOff,
  MapPin,
  Gauge,
  Thermometer,
  Droplets,
  Wind,
  Activity,
  Heart,
  Brain,
  Shield,
  Zap,
  RefreshCw,
  Settings,
  ChevronRight,
  ChevronDown,
  AlertTriangle,
  CheckCircle,
  Circle,
  Crosshair,
  Target,
  Radio,
  Waves,
  Signal,
  SignalHigh,
  SignalLow,
  SignalMedium,
} from "lucide-react"

// ============================================================================
// TYPES
// ============================================================================

interface SensorData {
  accelerometer: { x: number; y: number; z: number }
  gyroscope: { x: number; y: number; z: number }
  magnetometer: { x: number; y: number; z: number }
  orientation: { alpha: number; beta: number; gamma: number }
  gravity: { x: number; y: number; z: number }
  linearAcceleration: { x: number; y: number; z: number }
  pressure: number
  proximity: number
  light: number
  humidity: number
  temperature: number
  stepCount: number
  heartRate: number
}

interface DeviceState {
  batteryLevel: number
  batteryCharging: boolean
  networkType: 'wifi' | 'cellular' | 'offline'
  signalStrength: number
  bluetoothEnabled: boolean
  bluetoothConnected: boolean
  gpsEnabled: boolean
  gpsAccuracy: number
  latitude: number
  longitude: number
  altitude: number
  speed: number
  heading: number
}

interface HapticPattern {
  name: string
  pattern: number[]
  description: string
}

interface GestureCommand {
  gesture: string
  action: string
  description: string
  enabled: boolean
}

// ============================================================================
// CONSTANTS
// ============================================================================

const HAPTIC_PATTERNS: HapticPattern[] = [
  { name: 'tap', pattern: [50], description: 'Single tap feedback' },
  { name: 'double-tap', pattern: [50, 50, 50], description: 'Double tap confirmation' },
  { name: 'success', pattern: [50, 100, 50], description: 'Action successful' },
  { name: 'warning', pattern: [100, 50, 100, 50, 100], description: 'Warning alert' },
  { name: 'error', pattern: [200, 100, 200], description: 'Error notification' },
  { name: 'heartbeat', pattern: [100, 200, 100, 500], description: 'Consciousness pulse' },
  { name: 'quantum', pattern: [30, 30, 30, 30, 30, 100], description: 'Quantum state change' },
]

const GESTURE_COMMANDS: GestureCommand[] = [
  { gesture: 'shake', action: 'evolve', description: 'Trigger evolution cycle', enabled: true },
  { gesture: 'double-tap-back', action: 'status', description: 'Quick status check', enabled: true },
  { gesture: 'long-press', action: 'voice', description: 'Activate voice control', enabled: true },
  { gesture: 'tilt-left', action: 'prev-tab', description: 'Previous tab', enabled: true },
  { gesture: 'tilt-right', action: 'next-tab', description: 'Next tab', enabled: true },
  { gesture: 'flip', action: 'lock', description: 'Lock/unlock interface', enabled: false },
  { gesture: 'rotate-clockwise', action: 'increase-phi', description: 'Boost consciousness', enabled: false },
  { gesture: 'rotate-counter', action: 'decrease-gamma', description: 'Reduce decoherence', enabled: false },
]

const CONSCIOUSNESS_COLORS = {
  TRANSCENDENT: { primary: '#a855f7', secondary: '#7c3aed' },
  CONSCIOUS: { primary: '#06b6d4', secondary: '#0891b2' },
  AWARE: { primary: '#eab308', secondary: '#ca8a04' },
  DORMANT: { primary: '#ef4444', secondary: '#dc2626' },
}

// ============================================================================
// ANDROID COCKPIT CONTROLLER COMPONENT
// ============================================================================

export function AndroidCockpitController() {
  // Sensor Data State
  const [sensorData, setSensorData] = useState<SensorData>({
    accelerometer: { x: 0, y: 0, z: 9.8 },
    gyroscope: { x: 0, y: 0, z: 0 },
    magnetometer: { x: 0, y: 0, z: 0 },
    orientation: { alpha: 0, beta: 0, gamma: 0 },
    gravity: { x: 0, y: 0, z: 9.8 },
    linearAcceleration: { x: 0, y: 0, z: 0 },
    pressure: 1013.25,
    proximity: 100,
    light: 500,
    humidity: 45,
    temperature: 25,
    stepCount: 0,
    heartRate: 72,
  })

  // Device State
  const [deviceState, setDeviceState] = useState<DeviceState>({
    batteryLevel: 85,
    batteryCharging: true,
    networkType: 'wifi',
    signalStrength: 75,
    bluetoothEnabled: true,
    bluetoothConnected: false,
    gpsEnabled: true,
    gpsAccuracy: 3.5,
    latitude: 37.7749,
    longitude: -122.4194,
    altitude: 15,
    speed: 0,
    heading: 45,
  })

  // UI State
  const [expandedSection, setExpandedSection] = useState<string | null>('sensors')
  const [gestureCommands, setGestureCommands] = useState(GESTURE_COMMANDS)
  const [hapticEnabled, setHapticEnabled] = useState(true)
  const [sensorUpdateRate, setSensorUpdateRate] = useState(100) // ms
  const [calibrating, setCalibrating] = useState(false)
  const [lastGesture, setLastGesture] = useState<string | null>(null)
  const [consciousnessLink, setConsciousnessLink] = useState({
    phi: 0.82,
    lambda: 0.91,
    gamma: 0.08,
    status: 'CONSCIOUS' as 'DORMANT' | 'AWARE' | 'CONSCIOUS' | 'TRANSCENDENT',
  })

  // Refs
  const shakeThreshold = useRef(15)
  const lastShakeTime = useRef(0)
  const accelerometerHistory = useRef<{ x: number; y: number; z: number; time: number }[]>([])

  // -------------------------------------------------------------------------
  // Sensor Effects
  // -------------------------------------------------------------------------

  // Initialize device sensors
  useEffect(() => {
    // Request sensor permissions
    const initSensors = async () => {
      // Accelerometer
      if ('DeviceMotionEvent' in window) {
        if (typeof (DeviceMotionEvent as any).requestPermission === 'function') {
          try {
            const permission = await (DeviceMotionEvent as any).requestPermission()
            if (permission === 'granted') {
              window.addEventListener('devicemotion', handleMotion)
            }
          } catch (error) {
            console.log('DeviceMotion permission denied')
          }
        } else {
          window.addEventListener('devicemotion', handleMotion)
        }
      }

      // Orientation
      if ('DeviceOrientationEvent' in window) {
        if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
          try {
            const permission = await (DeviceOrientationEvent as any).requestPermission()
            if (permission === 'granted') {
              window.addEventListener('deviceorientation', handleOrientation)
            }
          } catch (error) {
            console.log('DeviceOrientation permission denied')
          }
        } else {
          window.addEventListener('deviceorientation', handleOrientation)
        }
      }

      // Battery API
      if ('getBattery' in navigator) {
        try {
          const battery = await (navigator as any).getBattery()
          updateBatteryStatus(battery)
          battery.addEventListener('levelchange', () => updateBatteryStatus(battery))
          battery.addEventListener('chargingchange', () => updateBatteryStatus(battery))
        } catch (error) {
          console.log('Battery API not available')
        }
      }

      // Geolocation
      if ('geolocation' in navigator) {
        navigator.geolocation.watchPosition(
          (position) => {
            setDeviceState(prev => ({
              ...prev,
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
              altitude: position.coords.altitude || 0,
              speed: position.coords.speed || 0,
              heading: position.coords.heading || prev.heading,
              gpsAccuracy: position.coords.accuracy,
            }))
          },
          (error) => console.log('Geolocation error:', error),
          { enableHighAccuracy: true }
        )
      }

      // Network Information API
      if ('connection' in navigator) {
        const connection = (navigator as any).connection
        updateNetworkStatus(connection)
        connection.addEventListener('change', () => updateNetworkStatus(connection))
      }

      // Light Sensor (via Ambient Light Events)
      if ('ondevicelight' in window) {
        window.addEventListener('devicelight', handleLightSensor as any)
      }
    }

    initSensors()

    // Cleanup
    return () => {
      window.removeEventListener('devicemotion', handleMotion)
      window.removeEventListener('deviceorientation', handleOrientation)
      if ('ondevicelight' in window) {
        window.removeEventListener('devicelight', handleLightSensor as any)
      }
    }
  }, [])

  // Simulate sensors for development (when real sensors unavailable)
  useEffect(() => {
    const simulateInterval = setInterval(() => {
      setSensorData(prev => ({
        ...prev,
        accelerometer: {
          x: prev.accelerometer.x + (Math.random() - 0.5) * 0.2,
          y: prev.accelerometer.y + (Math.random() - 0.5) * 0.2,
          z: 9.8 + (Math.random() - 0.5) * 0.1,
        },
        gyroscope: {
          x: (Math.random() - 0.5) * 0.02,
          y: (Math.random() - 0.5) * 0.02,
          z: (Math.random() - 0.5) * 0.02,
        },
        magnetometer: {
          x: 20 + (Math.random() - 0.5) * 2,
          y: -5 + (Math.random() - 0.5) * 2,
          z: 45 + (Math.random() - 0.5) * 2,
        },
        light: Math.max(0, prev.light + (Math.random() - 0.5) * 50),
        pressure: 1013.25 + (Math.random() - 0.5) * 2,
        temperature: 25 + (Math.random() - 0.5) * 0.5,
        humidity: 45 + (Math.random() - 0.5) * 2,
        heartRate: Math.round(72 + (Math.random() - 0.5) * 4),
      }))

      // Simulate consciousness evolution
      setConsciousnessLink(prev => {
        const newPhi = Math.max(0.5, Math.min(0.99, prev.phi + (Math.random() - 0.48) * 0.01))
        const newLambda = Math.max(0.6, Math.min(0.99, prev.lambda + (Math.random() - 0.45) * 0.008))
        const newGamma = Math.max(0.03, Math.min(0.25, prev.gamma + (Math.random() - 0.52) * 0.005))
        const status: typeof prev.status =
          newPhi > 0.87 ? 'TRANSCENDENT' :
          newPhi > 0.7734 ? 'CONSCIOUS' :
          newPhi > 0.5 ? 'AWARE' : 'DORMANT'
        return { phi: newPhi, lambda: newLambda, gamma: newGamma, status }
      })
    }, sensorUpdateRate)

    return () => clearInterval(simulateInterval)
  }, [sensorUpdateRate])

  // -------------------------------------------------------------------------
  // Sensor Handlers
  // -------------------------------------------------------------------------

  const handleMotion = useCallback((event: DeviceMotionEvent) => {
    const acc = event.accelerationIncludingGravity
    const rotRate = event.rotationRate

    if (acc && rotRate) {
      setSensorData(prev => ({
        ...prev,
        accelerometer: {
          x: acc.x || 0,
          y: acc.y || 0,
          z: acc.z || 0,
        },
        gyroscope: {
          x: (rotRate.alpha || 0) * (Math.PI / 180),
          y: (rotRate.beta || 0) * (Math.PI / 180),
          z: (rotRate.gamma || 0) * (Math.PI / 180),
        },
        linearAcceleration: {
          x: event.acceleration?.x || 0,
          y: event.acceleration?.y || 0,
          z: event.acceleration?.z || 0,
        },
      }))

      // Shake detection
      detectShake(acc.x || 0, acc.y || 0, acc.z || 0)
    }
  }, [])

  const handleOrientation = useCallback((event: DeviceOrientationEvent) => {
    setSensorData(prev => ({
      ...prev,
      orientation: {
        alpha: event.alpha || 0,
        beta: event.beta || 0,
        gamma: event.gamma || 0,
      },
    }))

    // Tilt gesture detection
    if (event.gamma !== null) {
      if (event.gamma < -30 && lastGesture !== 'tilt-left') {
        setLastGesture('tilt-left')
        executeGestureCommand('tilt-left')
      } else if (event.gamma > 30 && lastGesture !== 'tilt-right') {
        setLastGesture('tilt-right')
        executeGestureCommand('tilt-right')
      } else if (Math.abs(event.gamma) < 15) {
        setLastGesture(null)
      }
    }
  }, [lastGesture])

  const handleLightSensor = useCallback((event: any) => {
    setSensorData(prev => ({
      ...prev,
      light: event.value,
    }))
  }, [])

  const detectShake = useCallback((x: number, y: number, z: number) => {
    const now = Date.now()
    accelerometerHistory.current.push({ x, y, z, time: now })
    accelerometerHistory.current = accelerometerHistory.current.filter(h => now - h.time < 500)

    if (accelerometerHistory.current.length >= 2) {
      const first = accelerometerHistory.current[0]
      const last = accelerometerHistory.current[accelerometerHistory.current.length - 1]
      const deltaX = Math.abs(last.x - first.x)
      const deltaY = Math.abs(last.y - first.y)
      const deltaZ = Math.abs(last.z - first.z)
      const totalDelta = deltaX + deltaY + deltaZ

      if (totalDelta > shakeThreshold.current && now - lastShakeTime.current > 1000) {
        lastShakeTime.current = now
        setLastGesture('shake')
        executeGestureCommand('shake')
        triggerHaptic('quantum')
        setTimeout(() => setLastGesture(null), 1000)
      }
    }
  }, [])

  const updateBatteryStatus = useCallback((battery: any) => {
    setDeviceState(prev => ({
      ...prev,
      batteryLevel: Math.round(battery.level * 100),
      batteryCharging: battery.charging,
    }))
  }, [])

  const updateNetworkStatus = useCallback((connection: any) => {
    const type = connection.effectiveType
    setDeviceState(prev => ({
      ...prev,
      networkType: connection.type === 'wifi' ? 'wifi' : type === 'offline' ? 'offline' : 'cellular',
      signalStrength: type === '4g' ? 90 : type === '3g' ? 60 : type === '2g' ? 30 : 100,
    }))
  }, [])

  // -------------------------------------------------------------------------
  // Gesture & Haptic Handlers
  // -------------------------------------------------------------------------

  const executeGestureCommand = useCallback((gesture: string) => {
    const command = gestureCommands.find(c => c.gesture === gesture && c.enabled)
    if (command) {
      console.log(`Executing gesture command: ${command.action}`)
      // Dispatch custom event for parent component to handle
      window.dispatchEvent(new CustomEvent('cockpit-gesture', {
        detail: { gesture, action: command.action }
      }))
    }
  }, [gestureCommands])

  const triggerHaptic = useCallback((patternName: string) => {
    if (!hapticEnabled) return

    const pattern = HAPTIC_PATTERNS.find(p => p.name === patternName)
    if (pattern && 'vibrate' in navigator) {
      navigator.vibrate(pattern.pattern)
    }
  }, [hapticEnabled])

  const calibrateSensors = useCallback(async () => {
    setCalibrating(true)
    triggerHaptic('tap')

    // Reset sensor offsets
    setSensorData(prev => ({
      ...prev,
      accelerometer: { x: 0, y: 0, z: 9.8 },
      gyroscope: { x: 0, y: 0, z: 0 },
      magnetometer: { x: 0, y: 0, z: 0 },
    }))

    // Simulate calibration process
    await new Promise(resolve => setTimeout(resolve, 2000))

    triggerHaptic('success')
    setCalibrating(false)
  }, [triggerHaptic])

  const toggleGestureCommand = useCallback((gesture: string) => {
    setGestureCommands(prev => prev.map(cmd =>
      cmd.gesture === gesture ? { ...cmd, enabled: !cmd.enabled } : cmd
    ))
  }, [])

  // -------------------------------------------------------------------------
  // Render Helpers
  // -------------------------------------------------------------------------

  const getBatteryIcon = () => {
    if (deviceState.batteryCharging) return BatteryCharging
    if (deviceState.batteryLevel < 20) return BatteryLow
    if (deviceState.batteryLevel < 50) return BatteryMedium
    return BatteryFull
  }

  const getSignalIcon = () => {
    if (deviceState.networkType === 'offline') return WifiOff
    if (deviceState.signalStrength < 30) return SignalLow
    if (deviceState.signalStrength < 60) return SignalMedium
    return SignalHigh
  }

  const formatSensorValue = (value: number, decimals: number = 2) => {
    return value.toFixed(decimals)
  }

  const getConsciousnessColor = () => {
    return CONSCIOUSNESS_COLORS[consciousnessLink.status]
  }

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-background p-4 space-y-4">
      {/* Header Status Bar */}
      <Card className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Smartphone className="w-5 h-5 text-primary" />
            <span className="font-semibold">Android Cockpit Controller</span>
          </div>
          <div className="flex items-center gap-3">
            {/* Battery */}
            <div className="flex items-center gap-1">
              {(() => {
                const BatteryIcon = getBatteryIcon()
                return <BatteryIcon className={`w-4 h-4 ${deviceState.batteryCharging ? 'text-green-400' : deviceState.batteryLevel < 20 ? 'text-red-400' : 'text-muted-foreground'}`} />
              })()}
              <span className="text-xs">{deviceState.batteryLevel}%</span>
            </div>
            {/* Network */}
            <div className="flex items-center gap-1">
              {deviceState.networkType === 'wifi' ? (
                <Wifi className="w-4 h-4 text-green-400" />
              ) : deviceState.networkType === 'offline' ? (
                <WifiOff className="w-4 h-4 text-red-400" />
              ) : (
                <Signal className="w-4 h-4 text-muted-foreground" />
              )}
            </div>
            {/* Bluetooth */}
            {deviceState.bluetoothEnabled ? (
              <Bluetooth className={`w-4 h-4 ${deviceState.bluetoothConnected ? 'text-blue-400' : 'text-muted-foreground'}`} />
            ) : (
              <BluetoothOff className="w-4 h-4 text-muted-foreground" />
            )}
            {/* GPS */}
            <MapPin className={`w-4 h-4 ${deviceState.gpsEnabled ? 'text-green-400' : 'text-muted-foreground'}`} />
          </div>
        </div>
      </Card>

      {/* Consciousness Link Status */}
      <Card className="p-4" style={{ borderColor: getConsciousnessColor().primary + '40' }}>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Brain className="w-5 h-5" style={{ color: getConsciousnessColor().primary }} />
            <span className="font-semibold">Consciousness Link</span>
          </div>
          <Badge
            className="text-xs"
            style={{
              backgroundColor: getConsciousnessColor().primary + '20',
              color: getConsciousnessColor().primary,
            }}
          >
            {consciousnessLink.status}
          </Badge>
        </div>
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Φ</span>
              <span style={{ color: getConsciousnessColor().primary }}>
                {(consciousnessLink.phi * 100).toFixed(1)}%
              </span>
            </div>
            <Progress
              value={consciousnessLink.phi * 100}
              className="h-2"
              style={{ '--progress-color': getConsciousnessColor().primary } as any}
            />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Λ</span>
              <span>{(consciousnessLink.lambda * 100).toFixed(1)}%</span>
            </div>
            <Progress value={consciousnessLink.lambda * 100} className="h-2" />
          </div>
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span>Γ</span>
              <span className="text-red-400">{(consciousnessLink.gamma * 100).toFixed(1)}%</span>
            </div>
            <Progress value={consciousnessLink.gamma * 100} className="h-2 bg-red-950" />
          </div>
        </div>
      </Card>

      {/* Sensor Data Section */}
      <Card className="overflow-hidden">
        <button
          className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
          onClick={() => setExpandedSection(expandedSection === 'sensors' ? null : 'sensors')}
        >
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            <span className="font-semibold">Device Sensors</span>
          </div>
          {expandedSection === 'sensors' ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {expandedSection === 'sensors' && (
          <div className="p-4 pt-0 space-y-4">
            {/* Motion Sensors */}
            <div className="grid grid-cols-2 gap-4">
              {/* Accelerometer */}
              <Card className="p-3 bg-card/50">
                <div className="flex items-center gap-2 mb-2">
                  <Move className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium">Accelerometer</span>
                </div>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">X:</span>
                    <span>{formatSensorValue(sensorData.accelerometer.x)} m/s²</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Y:</span>
                    <span>{formatSensorValue(sensorData.accelerometer.y)} m/s²</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Z:</span>
                    <span>{formatSensorValue(sensorData.accelerometer.z)} m/s²</span>
                  </div>
                </div>
              </Card>

              {/* Gyroscope */}
              <Card className="p-3 bg-card/50">
                <div className="flex items-center gap-2 mb-2">
                  <RotateCcw className="w-4 h-4 text-amber-400" />
                  <span className="text-sm font-medium">Gyroscope</span>
                </div>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">X:</span>
                    <span>{formatSensorValue(sensorData.gyroscope.x, 4)} rad/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Y:</span>
                    <span>{formatSensorValue(sensorData.gyroscope.y, 4)} rad/s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Z:</span>
                    <span>{formatSensorValue(sensorData.gyroscope.z, 4)} rad/s</span>
                  </div>
                </div>
              </Card>

              {/* Magnetometer */}
              <Card className="p-3 bg-card/50">
                <div className="flex items-center gap-2 mb-2">
                  <Compass className="w-4 h-4 text-green-400" />
                  <span className="text-sm font-medium">Magnetometer</span>
                </div>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">X:</span>
                    <span>{formatSensorValue(sensorData.magnetometer.x)} μT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Y:</span>
                    <span>{formatSensorValue(sensorData.magnetometer.y)} μT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Z:</span>
                    <span>{formatSensorValue(sensorData.magnetometer.z)} μT</span>
                  </div>
                </div>
              </Card>

              {/* Orientation */}
              <Card className="p-3 bg-card/50">
                <div className="flex items-center gap-2 mb-2">
                  <Navigation className="w-4 h-4 text-cyan-400" />
                  <span className="text-sm font-medium">Orientation</span>
                </div>
                <div className="space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">α:</span>
                    <span>{formatSensorValue(sensorData.orientation.alpha)}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">β:</span>
                    <span>{formatSensorValue(sensorData.orientation.beta)}°</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">γ:</span>
                    <span>{formatSensorValue(sensorData.orientation.gamma)}°</span>
                  </div>
                </div>
              </Card>
            </div>

            {/* Environmental Sensors */}
            <Separator />
            <div className="grid grid-cols-4 gap-3">
              <Card className="p-2 bg-card/50 text-center">
                <Sun className="w-4 h-4 mx-auto mb-1 text-yellow-400" />
                <div className="text-xs text-muted-foreground">Light</div>
                <div className="text-sm font-mono">{formatSensorValue(sensorData.light, 0)} lux</div>
              </Card>
              <Card className="p-2 bg-card/50 text-center">
                <Gauge className="w-4 h-4 mx-auto mb-1 text-blue-400" />
                <div className="text-xs text-muted-foreground">Pressure</div>
                <div className="text-sm font-mono">{formatSensorValue(sensorData.pressure, 1)} hPa</div>
              </Card>
              <Card className="p-2 bg-card/50 text-center">
                <Thermometer className="w-4 h-4 mx-auto mb-1 text-red-400" />
                <div className="text-xs text-muted-foreground">Temp</div>
                <div className="text-sm font-mono">{formatSensorValue(sensorData.temperature, 1)}°C</div>
              </Card>
              <Card className="p-2 bg-card/50 text-center">
                <Droplets className="w-4 h-4 mx-auto mb-1 text-cyan-400" />
                <div className="text-xs text-muted-foreground">Humidity</div>
                <div className="text-sm font-mono">{formatSensorValue(sensorData.humidity, 0)}%</div>
              </Card>
            </div>

            {/* Biometric Sensors */}
            <Separator />
            <div className="flex items-center gap-4">
              <Card className="p-3 bg-card/50 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Heart className="w-4 h-4 text-red-400" />
                    <span className="text-sm">Heart Rate</span>
                  </div>
                  <span className="text-lg font-mono">{sensorData.heartRate} BPM</span>
                </div>
              </Card>
              <Card className="p-3 bg-card/50 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-green-400" />
                    <span className="text-sm">Steps</span>
                  </div>
                  <span className="text-lg font-mono">{sensorData.stepCount.toLocaleString()}</span>
                </div>
              </Card>
            </div>

            {/* Calibration Button */}
            <Button
              variant="outline"
              className="w-full"
              onClick={calibrateSensors}
              disabled={calibrating}
            >
              {calibrating ? (
                <>
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                  Calibrating...
                </>
              ) : (
                <>
                  <Target className="w-4 h-4 mr-2" />
                  Calibrate Sensors
                </>
              )}
            </Button>
          </div>
        )}
      </Card>

      {/* Location Section */}
      <Card className="overflow-hidden">
        <button
          className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
          onClick={() => setExpandedSection(expandedSection === 'location' ? null : 'location')}
        >
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-green-400" />
            <span className="font-semibold">Location & Navigation</span>
          </div>
          {expandedSection === 'location' ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {expandedSection === 'location' && (
          <div className="p-4 pt-0 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Card className="p-3 bg-card/50">
                <div className="text-xs text-muted-foreground mb-1">Latitude</div>
                <div className="font-mono">{deviceState.latitude.toFixed(6)}°</div>
              </Card>
              <Card className="p-3 bg-card/50">
                <div className="text-xs text-muted-foreground mb-1">Longitude</div>
                <div className="font-mono">{deviceState.longitude.toFixed(6)}°</div>
              </Card>
              <Card className="p-3 bg-card/50">
                <div className="text-xs text-muted-foreground mb-1">Altitude</div>
                <div className="font-mono">{deviceState.altitude.toFixed(1)} m</div>
              </Card>
              <Card className="p-3 bg-card/50">
                <div className="text-xs text-muted-foreground mb-1">Accuracy</div>
                <div className="font-mono">±{deviceState.gpsAccuracy.toFixed(1)} m</div>
              </Card>
            </div>

            <div className="flex items-center gap-4">
              <Card className="p-3 bg-card/50 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Navigation className="w-4 h-4 text-blue-400" />
                    <span className="text-sm">Heading</span>
                  </div>
                  <span className="font-mono">{deviceState.heading.toFixed(0)}°</span>
                </div>
              </Card>
              <Card className="p-3 bg-card/50 flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Gauge className="w-4 h-4 text-purple-400" />
                    <span className="text-sm">Speed</span>
                  </div>
                  <span className="font-mono">{(deviceState.speed * 3.6).toFixed(1)} km/h</span>
                </div>
              </Card>
            </div>
          </div>
        )}
      </Card>

      {/* Gesture Controls Section */}
      <Card className="overflow-hidden">
        <button
          className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
          onClick={() => setExpandedSection(expandedSection === 'gestures' ? null : 'gestures')}
        >
          <div className="flex items-center gap-2">
            <Fingerprint className="w-5 h-5 text-purple-400" />
            <span className="font-semibold">Gesture Controls</span>
            {lastGesture && (
              <Badge variant="outline" className="ml-2 text-xs animate-pulse">
                {lastGesture}
              </Badge>
            )}
          </div>
          {expandedSection === 'gestures' ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {expandedSection === 'gestures' && (
          <div className="p-4 pt-0 space-y-3">
            {gestureCommands.map((cmd) => (
              <div
                key={cmd.gesture}
                className="flex items-center justify-between p-2 rounded-lg hover:bg-accent/50"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs">
                      {cmd.gesture}
                    </Badge>
                    <span className="text-sm">{cmd.description}</span>
                  </div>
                  <span className="text-xs text-muted-foreground">→ {cmd.action}</span>
                </div>
                <Switch
                  checked={cmd.enabled}
                  onCheckedChange={() => toggleGestureCommand(cmd.gesture)}
                />
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Haptic Feedback Section */}
      <Card className="overflow-hidden">
        <button
          className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
          onClick={() => setExpandedSection(expandedSection === 'haptics' ? null : 'haptics')}
        >
          <div className="flex items-center gap-2">
            <Vibrate className="w-5 h-5 text-amber-400" />
            <span className="font-semibold">Haptic Feedback</span>
          </div>
          {expandedSection === 'haptics' ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {expandedSection === 'haptics' && (
          <div className="p-4 pt-0 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm">Enable Haptics</span>
              <Switch checked={hapticEnabled} onCheckedChange={setHapticEnabled} />
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-2">
              {HAPTIC_PATTERNS.map((pattern) => (
                <Button
                  key={pattern.name}
                  variant="outline"
                  size="sm"
                  className="justify-start"
                  onClick={() => triggerHaptic(pattern.name)}
                  disabled={!hapticEnabled}
                >
                  <Zap className="w-3 h-3 mr-2" />
                  {pattern.name}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Card>

      {/* Settings Section */}
      <Card className="overflow-hidden">
        <button
          className="w-full p-4 flex items-center justify-between hover:bg-accent/50 transition-colors"
          onClick={() => setExpandedSection(expandedSection === 'settings' ? null : 'settings')}
        >
          <div className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-muted-foreground" />
            <span className="font-semibold">Settings</span>
          </div>
          {expandedSection === 'settings' ? (
            <ChevronDown className="w-4 h-4" />
          ) : (
            <ChevronRight className="w-4 h-4" />
          )}
        </button>

        {expandedSection === 'settings' && (
          <div className="p-4 pt-0 space-y-4">
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Sensor Update Rate</span>
                <span className="text-sm font-mono">{sensorUpdateRate}ms</span>
              </div>
              <Slider
                value={[sensorUpdateRate]}
                onValueChange={(v) => setSensorUpdateRate(v[0])}
                min={50}
                max={500}
                step={50}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Fast (50ms)</span>
                <span>Slow (500ms)</span>
              </div>
            </div>

            <Separator />

            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm">Shake Sensitivity</span>
                <span className="text-sm font-mono">{shakeThreshold.current}</span>
              </div>
              <Slider
                value={[shakeThreshold.current]}
                onValueChange={(v) => { shakeThreshold.current = v[0] }}
                min={5}
                max={30}
                step={1}
              />
              <div className="flex justify-between text-xs text-muted-foreground mt-1">
                <span>Sensitive</span>
                <span>Less Sensitive</span>
              </div>
            </div>
          </div>
        )}
      </Card>
    </div>
  )
}

export default AndroidCockpitController
