import { useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { 
  Users, 
  Clock, 
  DollarSign, 
  Calendar,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  FileText
} from "lucide-react"
import { getActiveContracts, getTimeEntriesForApproval, approveTimeEntries } from "@/api/clients"
import { useToast } from "@/hooks/useToast"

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

interface TimeEntry {
  id: string
  contractId: string
  engineerName: string
  date: string
  hours: number
  description: string
  status: string
}

export function ActiveContracts() {
  const [contracts, setContracts] = useState<Contract[]>([])
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [selectedEntries, setSelectedEntries] = useState<string[]>([])
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [contractsResponse, timeEntriesResponse] = await Promise.all([
          getActiveContracts(),
          getTimeEntriesForApproval()
        ])
        
        setContracts((contractsResponse as any).contracts)
        setTimeEntries((timeEntriesResponse as any).timeEntries)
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

  const handleApproveSelected = async () => {
    if (selectedEntries.length === 0) {
      toast({
        title: "Error",
        description: "Please select time entries to approve",
        variant: "destructive",
      })
      return
    }

    try {
      const response = await approveTimeEntries(selectedEntries)
      toast({
        title: "Success",
        description: (response as any).message,
      })
      
      // Update time entries status
      setTimeEntries(prev => 
        prev.map(entry => 
          selectedEntries.includes(entry.id) 
            ? { ...entry, status: 'approved' }
            : entry
        )
      )
      setSelectedEntries([])
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  const toggleEntrySelection = (entryId: string) => {
    setSelectedEntries(prev => 
      prev.includes(entryId) 
        ? prev.filter(id => id !== entryId)
        : [...prev, entryId]
    )
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const pendingEntries = timeEntries.filter(entry => entry.status === 'pending')
  const totalPendingHours = pendingEntries.reduce((sum, entry) => sum + entry.hours, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Active Contracts
          </h1>
          <p className="text-muted-foreground">
            Manage your engineering contracts and approve time entries
          </p>
        </div>
      </div>

      <Tabs defaultValue="contracts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="contracts">Contracts Overview</TabsTrigger>
          <TabsTrigger value="timesheet" className="relative">
            Time Approval
            {pendingEntries.length > 0 && (
              <Badge className="ml-2 bg-red-500 text-white text-xs">
                {pendingEntries.length}
              </Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="contracts" className="space-y-6">
          <div className="grid gap-6">
            {contracts.map((contract) => (
              <Card key={contract.id} className="bg-white/60 backdrop-blur-sm hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Avatar className="h-12 w-12">
                        <AvatarImage src={`/avatars/${contract.engineerId}.png`} />
                        <AvatarFallback>{contract.engineerName.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <CardTitle className="text-lg">{contract.engineerName}</CardTitle>
                        <CardDescription>{contract.projectName}</CardDescription>
                      </div>
                    </div>
                    <Badge 
                      variant={contract.status === 'active' ? 'default' : 'secondary'}
                      className={contract.status === 'active' ? 'bg-green-100 text-green-800' : ''}
                    >
                      {contract.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-green-600" />
                      <div>
                        <p className="text-sm font-medium">${contract.hourlyRate}/hr</p>
                        <p className="text-xs text-muted-foreground">Hourly Rate</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-blue-600" />
                      <div>
                        <p className="text-sm font-medium">{contract.hoursThisWeek}h</p>
                        <p className="text-xs text-muted-foreground">This Week</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-purple-600" />
                      <div>
                        <p className="text-sm font-medium">
                          {new Date(contract.startDate).toLocaleDateString()}
                        </p>
                        <p className="text-xs text-muted-foreground">Start Date</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <DollarSign className="h-4 w-4 text-orange-600" />
                      <div>
                        <p className="text-sm font-medium">
                          ${(contract.hourlyRate * contract.hoursThisWeek).toLocaleString()}
                        </p>
                        <p className="text-xs text-muted-foreground">Week Total</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-4 flex gap-2">
                    <Button variant="outline" size="sm">
                      <MessageSquare className="mr-2 h-4 w-4" />
                      Message
                    </Button>
                    <Button variant="outline" size="sm">
                      <FileText className="mr-2 h-4 w-4" />
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timesheet" className="space-y-6">
          <Card className="bg-white/60 backdrop-blur-sm">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-blue-600" />
                    Time Entry Approval
                  </CardTitle>
                  <CardDescription>
                    Review and approve time entries from your engineers
                  </CardDescription>
                </div>
                {selectedEntries.length > 0 && (
                  <Button 
                    onClick={handleApproveSelected}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="mr-2 h-4 w-4" />
                    Approve Selected ({selectedEntries.length})
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              {pendingEntries.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                  <p className="text-lg font-medium">All caught up!</p>
                  <p className="text-muted-foreground">No pending time entries to review</p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg border border-blue-200">
                    <div>
                      <p className="font-medium">Pending Approval</p>
                      <p className="text-sm text-muted-foreground">
                        {pendingEntries.length} entries • {totalPendingHours} hours total
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setSelectedEntries(pendingEntries.map(e => e.id))}
                    >
                      Select All
                    </Button>
                  </div>

                  {timeEntries.map((entry) => (
                    <div 
                      key={entry.id} 
                      className={`p-4 rounded-lg border transition-colors ${
                        entry.status === 'pending' 
                          ? selectedEntries.includes(entry.id)
                            ? 'bg-blue-50 border-blue-300'
                            : 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100'
                          : entry.status === 'approved'
                          ? 'bg-green-50 border-green-200'
                          : 'bg-gray-50 border-gray-200'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          {entry.status === 'pending' && (
                            <input
                              type="checkbox"
                              checked={selectedEntries.includes(entry.id)}
                              onChange={() => toggleEntrySelection(entry.id)}
                              className="h-4 w-4 text-blue-600 rounded"
                            />
                          )}
                          <div>
                            <p className="font-medium">{entry.engineerName}</p>
                            <p className="text-sm text-muted-foreground">
                              {new Date(entry.date).toLocaleDateString()} • {entry.hours} hours
                            </p>
                            <p className="text-sm mt-1">{entry.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge 
                            variant={
                              entry.status === 'approved' ? 'default' : 
                              entry.status === 'pending' ? 'secondary' : 'outline'
                            }
                            className={
                              entry.status === 'approved' ? 'bg-green-100 text-green-800' :
                              entry.status === 'pending' ? 'bg-yellow-100 text-yellow-800' : ''
                            }
                          >
                            {entry.status}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}