import { useState } from "react"
import { useForm } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"
import { UserPlus, X, Plus, DollarSign, Clock, Briefcase } from "lucide-react"
import { submitEngineerRequest } from "@/api/clients"
import { useToast } from "@/hooks/useToast"
import { useNavigate } from "react-router-dom"

interface RequestForm {
  experienceLevel: string
  hoursPerWeek: number
  duration: string
  budgetMin: number
  budgetMax: number
  description: string
}

const popularSkills = [
  'React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'Vue.js', 'Angular',
  'Django', 'Flask', 'Express.js', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS',
  'Docker', 'Kubernetes', 'GraphQL', 'REST API', 'Git', 'CI/CD'
]

export function RequestEngineer() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [customSkill, setCustomSkill] = useState("")
  const [budgetRange, setBudgetRange] = useState([80, 150])
  const [loading, setLoading] = useState(false)
  const { toast } = useToast()
  const navigate = useNavigate()

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<RequestForm>({
    defaultValues: {
      hoursPerWeek: 40,
      budgetMin: 80,
      budgetMax: 150
    }
  })

  const addSkill = (skill: string) => {
    if (!selectedSkills.includes(skill)) {
      setSelectedSkills([...selectedSkills, skill])
    }
  }

  const removeSkill = (skill: string) => {
    setSelectedSkills(selectedSkills.filter(s => s !== skill))
  }

  const addCustomSkill = () => {
    if (customSkill.trim() && !selectedSkills.includes(customSkill.trim())) {
      setSelectedSkills([...selectedSkills, customSkill.trim()])
      setCustomSkill("")
    }
  }

  const onSubmit = async (data: RequestForm) => {
    if (selectedSkills.length === 0) {
      toast({
        title: "Error",
        description: "Please select at least one skill",
        variant: "destructive",
      })
      return
    }

    setLoading(true)
    try {
      const response = await submitEngineerRequest({
        skills: selectedSkills,
        experienceLevel: data.experienceLevel,
        hoursPerWeek: data.hoursPerWeek,
        duration: data.duration,
        budget: { min: budgetRange[0], max: budgetRange[1] },
        description: data.description
      })

      toast({
        title: "Success",
        description: (response as any).message,
      })
      navigate('/client/dashboard')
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

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Request an Engineer
        </h1>
        <p className="text-muted-foreground mt-2">
          Tell us about your project and we'll match you with the perfect engineer
        </p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Briefcase className="h-5 w-5 text-blue-600" />
              Project Requirements
            </CardTitle>
            <CardDescription>
              Describe what you're looking for in an engineer
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Skills Selection */}
            <div className="space-y-3">
              <Label>Required Skills *</Label>
              <div className="flex flex-wrap gap-2 mb-3">
                {selectedSkills.map((skill) => (
                  <Badge key={skill} variant="secondary" className="bg-blue-100 text-blue-800">
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeSkill(skill)}
                      className="ml-2 hover:text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                {popularSkills.map((skill) => (
                  <Button
                    key={skill}
                    type="button"
                    variant={selectedSkills.includes(skill) ? "default" : "outline"}
                    size="sm"
                    onClick={() => addSkill(skill)}
                    className={selectedSkills.includes(skill) ? "bg-blue-600 hover:bg-blue-700" : ""}
                  >
                    {skill}
                  </Button>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  placeholder="Add custom skill"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCustomSkill())}
                />
                <Button type="button" onClick={addCustomSkill} size="icon">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Experience Level */}
            <div className="space-y-2">
              <Label htmlFor="experienceLevel">Experience Level *</Label>
              <Select onValueChange={(value) => setValue('experienceLevel', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select experience level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mid">Mid-level (3-5 years)</SelectItem>
                  <SelectItem value="senior">Senior (5-8 years)</SelectItem>
                  <SelectItem value="lead">Lead (8+ years)</SelectItem>
                </SelectContent>
              </Select>
              {errors.experienceLevel && (
                <p className="text-sm text-red-600">Experience level is required</p>
              )}
            </div>

            {/* Project Description */}
            <div className="space-y-2">
              <Label htmlFor="description">Project Description *</Label>
              <Textarea
                {...register('description', { required: 'Project description is required' })}
                placeholder="Describe your project, goals, and what you expect from the engineer..."
                rows={4}
              />
              {errors.description && (
                <p className="text-sm text-red-600">{errors.description.message}</p>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-600" />
              Time & Budget
            </CardTitle>
            <CardDescription>
              Set your project timeline and budget expectations
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Hours per Week */}
            <div className="space-y-2">
              <Label htmlFor="hoursPerWeek">Hours per Week</Label>
              <Input
                type="number"
                {...register('hoursPerWeek', { 
                  required: 'Hours per week is required',
                  min: { value: 10, message: 'Minimum 10 hours per week' },
                  max: { value: 40, message: 'Maximum 40 hours per week' }
                })}
                min="10"
                max="40"
              />
              {errors.hoursPerWeek && (
                <p className="text-sm text-red-600">{errors.hoursPerWeek.message}</p>
              )}
            </div>

            {/* Duration */}
            <div className="space-y-2">
              <Label htmlFor="duration">Project Duration *</Label>
              <Select onValueChange={(value) => setValue('duration', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select project duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-3months">1-3 months</SelectItem>
                  <SelectItem value="3-6months">3-6 months</SelectItem>
                  <SelectItem value="6-12months">6-12 months</SelectItem>
                  <SelectItem value="12months+">12+ months</SelectItem>
                </SelectContent>
              </Select>
              {errors.duration && (
                <p className="text-sm text-red-600">Duration is required</p>
              )}
            </div>

            {/* Budget Range */}
            <div className="space-y-4">
              <Label>Hourly Rate Budget (USD)</Label>
              <div className="px-4">
                <Slider
                  value={budgetRange}
                  onValueChange={setBudgetRange}
                  max={200}
                  min={50}
                  step={5}
                  className="w-full"
                />
                <div className="flex justify-between text-sm text-muted-foreground mt-2">
                  <span>$50/hr</span>
                  <span className="font-medium text-blue-600">
                    ${budgetRange[0]} - ${budgetRange[1]}/hr
                  </span>
                  <span>$200/hr</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => navigate('/client/dashboard')}
            className="flex-1"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
          >
            {loading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
            ) : (
              <UserPlus className="mr-2 h-4 w-4" />
            )}
            Submit Request
          </Button>
        </div>
      </form>
    </div>
  )
}