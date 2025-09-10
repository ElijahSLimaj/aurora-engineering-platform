import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { 
  Briefcase, 
  Clock, 
  DollarSign, 
  TrendingUp,
  Calendar,
  Play,
  Pause,
  Square
} from "lucide-react"
import { getEngineerDashboard, getEngineerContracts } from "@/api/engineers"
import { useToast } from "@/hooks/useToast"
import { Link } from "react-router-dom"

interface DashboardData {
  activeContracts: number
  hoursThisWeek: number
  earnings: {
    thisWeek: number
    thisMonth: number
  }
  recentActivity: Array<{
    id: string
    type: string
    description: string
    timestamp: string
  }>
}

interface Contract {
  id: string
  clientName: string
  projectName: string
  hourlyRate: number
  status: string
  startDate: string
  description: string
}

export function EngineerDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [contracts, setContracts] = useState<Contract[]>([])
  const [isTracking, setIsTracking] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardResponse, contractsResponse] = await Promise.all([
          getEngineerDashboard(),
          getEngineerContracts()
        ])
        
        setDashboardData(dashboardResponse as DashboardData)
        setContracts((contractsResponse as any).contracts)
      } catch (error: any) {
        toast({
          title: "Error",
          description: error.message,
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [toast])

  useEffect(() => {
    let interval: NodeJS.Timeout
    if (isTracking) {
      interval = setInterval(() => {
        setCurrentTime(prev => prev + 1)
      }, 1000)
    }
    return () => clearInterval(interval)
  }, [isTracking])

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const secs = seconds % 60
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }

  const toggleTracking = () => {
    setIsTracking(!isTracking)
    if (!isTracking) {
      toast({
        title: "Timer Started",
        description: "Time tracking has begun for your current project",
      })
    } else {
      toast({
        title: "Timer Paused",
        description: `Tracked ${formatTime(currentTime)} for this session`,
      })
    }
  }

  const stopTracking = () => {
    setIsTracking(false)
    toast({
      title: "Time Logged",
      description: `Successfully logged ${formatTime(currentTime)} to your timesheet`,
    })
    setCurrentTime(0)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!dashboardData) return null

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Engineer Dashboard
          </h1>
          <p className="text-muted-foreground">
            Track your time and manage your active projects
          </p>
        </div>
        <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <Link to="/engineer/time-tracking">
            <Clock className="mr-2 h-4 w-4" />
            Time Tracking
          </Link>
        </Button>
      </div>

      {/* Quick Time Tracker */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Quick Time Tracker
          </CardTitle>
          <CardDescription>
            Start tracking time for your current project
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="text-3xl font-mono font-bold text-blue-600">
              {formatTime(currentTime)}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={toggleTracking}
                variant={isTracking ? "secondary" : "default"}
                className={isTracking ? "" : "bg-green-600 hover:bg-green-700"}
              >
                {isTracking ? (
                  <>
                    <Pause className="mr-2 h-4 w-4" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="mr-2 h-4 w-4" />
                    Start
                  </>
                )}
              </Button>
              {currentTime > 0 && (
                <Button onClick={stopTracking} variant="outline">
                  <Square className="mr-2 h-4 w-4" />
                  Stop & Log
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white/60 backdrop-blur-sm border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Contracts</CardTitle>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{dashboardData.activeContracts}</div>
            <p className="text-xs text-muted-foreground">
              Projects in progress
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hours This Week</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{dashboardData.hoursThisWeek}</div>
            <Progress value={(dashboardData.hoursThisWeek / 40) * 100} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {Math.round((dashboardData.hoursThisWeek / 40) * 100)}% of target
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-purple-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Week Earnings</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              ${dashboardData.earnings.thisWeek.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Current week
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-orange-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Month Earnings</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              ${dashboardData.earnings.thisMonth.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              Current month
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Contracts */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              Active Projects
            </CardTitle>
            <CardDescription>
              Your current client engagements
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {contracts.map((contract) => (
              <div key={contract.id} className="p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium">{contract.projectName}</h4>
                  <Badge className="bg-green-100 text-green-800">
                    ${contract.hourlyRate}/hr
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-2">{contract.clientName}</p>
                <p className="text-sm">{contract.description}</p>
                <div className="flex items-center justify-between mt-3">
                  <span className="text-xs text-muted-foreground">
                    Started {new Date(contract.startDate).toLocaleDateString()}
                  </span>
                  <Button size="sm" variant="outline">
                    Track Time
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-green-600" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Your latest work updates
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboardData.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gradient-to-r from-green-50 to-blue-50 border border-green-100">
                <div className="flex-shrink-0 mt-1">
                  {activity.type === 'time_logged' && <Clock className="h-4 w-4 text-blue-600" />}
                  {activity.type === 'payment' && <DollarSign className="h-4 w-4 text-green-600" />}
                  {activity.type === 'contract' && <Briefcase className="h-4 w-4 text-purple-600" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium">{activity.description}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(activity.timestamp).toLocaleDateString()} at{' '}
                    {new Date(activity.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}