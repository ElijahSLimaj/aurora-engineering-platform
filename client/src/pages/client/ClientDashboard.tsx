import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { 
  Users, 
  Clock, 
  DollarSign, 
  FileText, 
  TrendingUp,
  Calendar,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import { getClientDashboard, getActiveContracts } from "@/api/clients"
import { useToast } from "@/hooks/useToast"
import { Link } from "react-router-dom"

interface DashboardData {
  activeContracts: number
  pendingRequests: number
  totalSpent: number
  recentActivity: Array<{
    id: string
    type: string
    description: string
    timestamp: string
  }>
}

interface Contract {
  id: string
  engineerId: string
  engineerName: string
  projectName: string
  hourlyRate: number
  hoursThisWeek: number
  status: string
  startDate: string
}

export function ClientDashboard() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null)
  const [contracts, setContracts] = useState<Contract[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [dashboardResponse, contractsResponse] = await Promise.all([
          getClientDashboard(),
          getActiveContracts()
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
            Client Dashboard
          </h1>
          <p className="text-muted-foreground">
            Manage your engineering contracts and track progress
          </p>
        </div>
        <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <Link to="/client/request-engineer">
            <Users className="mr-2 h-4 w-4" />
            Request Engineer
          </Link>
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card className="bg-white/60 backdrop-blur-sm border-blue-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Contracts</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{dashboardData.activeContracts}</div>
            <p className="text-xs text-muted-foreground">
              Engineers currently working
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-green-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Requests</CardTitle>
            <Clock className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{dashboardData.pendingRequests}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting engineer matches
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-purple-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Spent</CardTitle>
            <DollarSign className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              ${dashboardData.totalSpent.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">
              This month
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm border-orange-200 hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Weekly Hours</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {contracts.reduce((sum, contract) => sum + contract.hoursThisWeek, 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Across all contracts
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Active Contracts */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5 text-blue-600" />
              Active Contracts
            </CardTitle>
            <CardDescription>
              Your currently engaged engineers
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {contracts.slice(0, 3).map((contract) => (
              <div key={contract.id} className="flex items-center justify-between p-4 rounded-lg bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-100">
                <div className="flex items-center space-x-3">
                  <Avatar>
                    <AvatarImage src={`/avatars/${contract.engineerId}.png`} />
                    <AvatarFallback>{contract.engineerName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{contract.engineerName}</p>
                    <p className="text-sm text-muted-foreground">{contract.projectName}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">${contract.hourlyRate}/hr</p>
                  <p className="text-sm text-muted-foreground">{contract.hoursThisWeek}h this week</p>
                </div>
              </div>
            ))}
            <Button variant="outline" className="w-full" asChild>
              <Link to="/client/contracts">View All Contracts</Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Activity */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-600" />
              Recent Activity
            </CardTitle>
            <CardDescription>
              Latest updates from your projects
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {dashboardData.recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gradient-to-r from-green-50 to-blue-50 border border-green-100">
                <div className="flex-shrink-0 mt-1">
                  {activity.type === 'time_entry' && <Clock className="h-4 w-4 text-blue-600" />}
                  {activity.type === 'invoice' && <FileText className="h-4 w-4 text-green-600" />}
                  {activity.type === 'contract' && <CheckCircle className="h-4 w-4 text-purple-600" />}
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