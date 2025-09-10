import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar } from "@/components/ui/calendar"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { 
  Timer, 
  Play, 
  Pause, 
  Square, 
  Clock, 
  Calendar as CalendarIcon,
  Plus,
  CheckCircle,
  AlertCircle
} from "lucide-react"
import { getEngineerTimeEntries, logTimeEntry, getEngineerContracts } from "@/api/engineers"
import { useToast } from "@/hooks/useToast"
import { format } from "date-fns"
import { cn } from "@/lib/utils"

interface TimeEntry {
  id: string
  contractId: string
  projectName: string
  date: string
  hours: number
  description: string
  status: string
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

interface TimeForm {
  contractId: string
  date: Date
  hours: number
  description: string
}

export function TimeTracking() {
  const [timeEntries, setTimeEntries] = useState<TimeEntry[]>([])
  const [contracts, setContracts] = useState<Contract[]>([])
  const [isTracking, setIsTracking] = useState(false)
  const [currentTime, setCurrentTime] = useState(0)
  const [selectedContract, setSelectedContract] = useState<string>("")
  const [loading, setLoading] = useState(true)
  const { toast } = useToast()

  const { register, handleSubmit, setValue, watch, reset, formState: { errors } } = useForm<TimeForm>({
    defaultValues: {
      date: new Date(),
      hours: 0
    }
  })

  const watchedDate = watch('date')

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [timeEntriesResponse, contractsResponse] = await Promise.all([
          getEngineerTimeEntries(),
          getEngineerContracts()
        ])
        
        setTimeEntries((timeEntriesResponse as any).timeEntries)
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
    if (!selectedContract) {
      toast({
        title: "Error",
        description: "Please select a project before starting the timer",
        variant: "destructive",
      })
      return
    }

    setIsTracking(!isTracking)
    if (!isTracking) {
      toast({
        title: "Timer Started",
        description: "Time tracking has begun",
      })
    } else {
      toast({
        title: "Timer Paused",
        description: `Tracked ${formatTime(currentTime)} for this session`,
      })
    }
  }

  const stopAndLogTime = () => {
    if (currentTime === 0) return

    const hours = currentTime / 3600
    setValue('hours', Math.round(hours * 100) / 100)
    setValue('contractId', selectedContract)
    setIsTracking(false)
    setCurrentTime(0)
    
    toast({
      title: "Time Stopped",
      description: "Time has been added to the manual entry form below",
    })
  }

  const onSubmit = async (data: TimeForm) => {
    try {
      const response = await logTimeEntry({
        contractId: data.contractId,
        date: format(data.date, 'yyyy-MM-dd'),
        hours: data.hours,
        description: data.description
      })

      toast({
        title: "Success",
        description: (response as any).message,
      })

      // Add new entry to the list
      const newEntry: TimeEntry = {
        id: (response as any).timeEntryId,
        contractId: data.contractId,
        projectName: contracts.find(c => c.id === data.contractId)?.projectName || '',
        date: format(data.date, 'yyyy-MM-dd'),
        hours: data.hours,
        description: data.description,
        status: 'pending'
      }
      setTimeEntries(prev => [newEntry, ...prev])
      reset()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  const thisWeekEntries = timeEntries.filter(entry => {
    const entryDate = new Date(entry.date)
    const now = new Date()
    const weekStart = new Date(now.setDate(now.getDate() - now.getDay()))
    return entryDate >= weekStart
  })

  const totalHoursThisWeek = thisWeekEntries.reduce((sum, entry) => sum + entry.hours, 0)

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Time Tracking
          </h1>
          <p className="text-muted-foreground">
            Track your work hours and manage time entries
          </p>
        </div>
      </div>

      {/* Timer Card */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Timer className="h-5 w-5 text-blue-600" />
            Live Timer
          </CardTitle>
          <CardDescription>
            Track time in real-time for your current project
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <Select value={selectedContract} onValueChange={setSelectedContract}>
              <SelectTrigger className="flex-1">
                <SelectValue placeholder="Select a project" />
              </SelectTrigger>
              <SelectContent>
                {contracts.map((contract) => (
                  <SelectItem key={contract.id} value={contract.id}>
                    {contract.projectName} - {contract.clientName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="text-4xl font-mono font-bold text-blue-600">
              {formatTime(currentTime)}
            </div>
            <div className="flex gap-2">
              <Button
                onClick={toggleTracking}
                variant={isTracking ? "secondary" : "default"}
                className={isTracking ? "" : "bg-green-600 hover:bg-green-700"}
                disabled={!selectedContract}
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
                <Button onClick={stopAndLogTime} variant="outline">
                  <Square className="mr-2 h-4 w-4" />
                  Stop & Add to Form
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Manual Time Entry */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plus className="h-5 w-5 text-green-600" />
              Add Time Entry
            </CardTitle>
            <CardDescription>
              Manually log time for completed work
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="contractId">Project *</Label>
                <Select onValueChange={(value) => setValue('contractId', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a project" />
                  </SelectTrigger>
                  <SelectContent>
                    {contracts.map((contract) => (
                      <SelectItem key={contract.id} value={contract.id}>
                        {contract.projectName} - {contract.clientName}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.contractId && (
                  <p className="text-sm text-red-600">Project is required</p>
                )}
              </div>

              <div className="space-y-2">
                <Label>Date *</Label>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className={cn(
                        "w-full justify-start text-left font-normal",
                        !watchedDate && "text-muted-foreground"
                      )}
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {watchedDate ? format(watchedDate, "PPP") : <span>Pick a date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={watchedDate}
                      onSelect={(date) => setValue('date', date || new Date())}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              <div className="space-y-2">
                <Label htmlFor="hours">Hours *</Label>
                <Input
                  type="number"
                  step="0.25"
                  min="0.25"
                  max="24"
                  {...register('hours', { 
                    required: 'Hours is required',
                    min: { value: 0.25, message: 'Minimum 0.25 hours' },
                    max: { value: 24, message: 'Maximum 24 hours per day' }
                  })}
                />
                {errors.hours && (
                  <p className="text-sm text-red-600">{errors.hours.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  {...register('description', { required: 'Description is required' })}
                  placeholder="Describe what you worked on..."
                  rows={3}
                />
                {errors.description && (
                  <p className="text-sm text-red-600">{errors.description.message}</p>
                )}
              </div>

              <Button type="submit" className="w-full bg-green-600 hover:bg-green-700">
                <Plus className="mr-2 h-4 w-4" />
                Log Time Entry
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Weekly Summary */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-purple-600" />
              This Week Summary
            </CardTitle>
            <CardDescription>
              Your time tracking progress for this week
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-600">
                {totalHoursThisWeek.toFixed(1)}h
              </div>
              <p className="text-sm text-muted-foreground">Total hours logged</p>
            </div>

            <div className="space-y-2">
              {contracts.map((contract) => {
                const contractHours = thisWeekEntries
                  .filter(entry => entry.contractId === contract.id)
                  .reduce((sum, entry) => sum + entry.hours, 0)
                
                if (contractHours === 0) return null

                return (
                  <div key={contract.id} className="flex items-center justify-between p-3 rounded-lg bg-purple-50 border border-purple-100">
                    <div>
                      <p className="font-medium text-sm">{contract.projectName}</p>
                      <p className="text-xs text-muted-foreground">{contract.clientName}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-medium">{contractHours.toFixed(1)}h</p>
                      <p className="text-xs text-muted-foreground">
                        ${(contractHours * contract.hourlyRate).toFixed(0)}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Time Entries */}
      <Card className="bg-white/60 backdrop-blur-sm">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-blue-600" />
            Recent Time Entries
          </CardTitle>
          <CardDescription>
            Your latest logged work sessions
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {timeEntries.slice(0, 10).map((entry) => (
              <div key={entry.id} className="flex items-center justify-between p-4 rounded-lg border bg-gradient-to-r from-blue-50 to-green-50">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {entry.status === 'approved' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <AlertCircle className="h-5 w-5 text-yellow-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{entry.projectName}</p>
                    <p className="text-sm text-muted-foreground">{entry.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(entry.date).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium">{entry.hours}h</p>
                  <Badge 
                    variant={entry.status === 'approved' ? 'default' : 'secondary'}
                    className={entry.status === 'approved' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
                  >
                    {entry.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  )
}