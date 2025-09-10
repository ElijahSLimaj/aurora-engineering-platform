import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { 
  User, 
  Edit, 
  Save, 
  X, 
  Plus,
  DollarSign,
  Clock,
  Star
} from "lucide-react"
import { getEngineerProfile, updateEngineerProfile } from "@/api/engineers"
import { useToast } from "@/hooks/useToast"

interface Profile {
  id: string
  auroraId: string
  displayName: string
  skills: string[]
  experience: number
  hourlyRate: number
  availability: string
  bio: string
}

interface ProfileForm {
  hourlyRate: number
  availability: string
  bio: string
}

const popularSkills = [
  'React', 'Node.js', 'TypeScript', 'Python', 'JavaScript', 'Vue.js', 'Angular',
  'Django', 'Flask', 'Express.js', 'MongoDB', 'PostgreSQL', 'MySQL', 'AWS',
  'Docker', 'Kubernetes', 'GraphQL', 'REST API', 'Git', 'CI/CD'
]

export function EngineerProfile() {
  const [profile, setProfile] = useState<Profile | null>(null)
  const [isEditing, setIsEditing] = useState(false)
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])
  const [customSkill, setCustomSkill] = useState("")
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const { toast } = useToast()

  const { register, handleSubmit, setValue, reset, formState: { errors } } = useForm<ProfileForm>()

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await getEngineerProfile()
        const profileData = (response as any).profile
        setProfile(profileData)
        setSelectedSkills(profileData.skills)
        
        // Set form values
        setValue('hourlyRate', profileData.hourlyRate)
        setValue('availability', profileData.availability)
        setValue('bio', profileData.bio)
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

    fetchProfile()
  }, [toast, setValue])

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

  const onSubmit = async (data: ProfileForm) => {
    setSaving(true)
    try {
      const response = await updateEngineerProfile({
        skills: selectedSkills,
        hourlyRate: data.hourlyRate,
        availability: data.availability,
        bio: data.bio
      })

      toast({
        title: "Success",
        description: (response as any).message,
      })

      // Update local profile
      if (profile) {
        setProfile({
          ...profile,
          skills: selectedSkills,
          hourlyRate: data.hourlyRate,
          availability: data.availability,
          bio: data.bio
        })
      }
      
      setIsEditing(false)
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    } finally {
      setSaving(false)
    }
  }

  const cancelEdit = () => {
    if (profile) {
      setSelectedSkills(profile.skills)
      reset({
        hourlyRate: profile.hourlyRate,
        availability: profile.availability,
        bio: profile.bio
      })
    }
    setIsEditing(false)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (!profile) return null

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Engineer Profile
          </h1>
          <p className="text-muted-foreground">
            Manage your professional profile and availability
          </p>
        </div>
        {!isEditing && (
          <Button onClick={() => setIsEditing(true)} className="bg-blue-600 hover:bg-blue-700">
            <Edit className="mr-2 h-4 w-4" />
            Edit Profile
          </Button>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Overview */}
        <Card className="bg-white/60 backdrop-blur-sm">
          <CardHeader className="text-center">
            <Avatar className="h-24 w-24 mx-auto mb-4">
              <AvatarImage src="/avatars/engineer.png" />
              <AvatarFallback className="text-lg">
                {profile.displayName.split(' ').map(n => n[0]).join('')}
              </AvatarFallback>
            </Avatar>
            <CardTitle>{profile.displayName}</CardTitle>
            <CardDescription>Aurora ID: {profile.auroraId}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Experience</span>
              <Badge variant="secondary">{profile.experience} years</Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Hourly Rate</span>
              <Badge className="bg-green-100 text-green-800">
                ${profile.hourlyRate}/hr
              </Badge>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Availability</span>
              <Badge 
                variant={profile.availability === 'available' ? 'default' : 'secondary'}
                className={profile.availability === 'available' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}
              >
                {profile.availability}
              </Badge>
            </div>
          </CardContent>
        </Card>

        {/* Profile Details */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleSubmit(onSubmit)}>
            {/* Skills */}
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-yellow-600" />
                  Skills & Expertise
                </CardTitle>
                <CardDescription>
                  Your technical skills and areas of expertise
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {selectedSkills.map((skill) => (
                    <Badge key={skill} variant="secondary" className="bg-blue-100 text-blue-800">
                      {skill}
                      {isEditing && (
                        <button
                          type="button"
                          onClick={() => removeSkill(skill)}
                          className="ml-2 hover:text-red-600"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      )}
                    </Badge>
                  ))}
                </div>
                
                {isEditing && (
                  <>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {popularSkills
                        .filter(skill => !selectedSkills.includes(skill))
                        .map((skill) => (
                        <Button
                          key={skill}
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => addSkill(skill)}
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
                  </>
                )}
              </CardContent>
            </Card>

            {/* Professional Details */}
            <Card className="bg-white/60 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5 text-blue-600" />
                  Professional Details
                </CardTitle>
                <CardDescription>
                  Your rate, availability, and professional information
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="hourlyRate">Hourly Rate (USD)</Label>
                    {isEditing ? (
                      <div className="relative">
                        <DollarSign className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Input
                          type="number"
                          min="50"
                          max="200"
                          step="5"
                          className="pl-9"
                          {...register('hourlyRate', { 
                            required: 'Hourly rate is required',
                            min: { value: 50, message: 'Minimum rate is $50/hr' },
                            max: { value: 200, message: 'Maximum rate is $200/hr' }
                          })}
                        />
                        {errors.hourlyRate && (
                          <p className="text-sm text-red-600">{errors.hourlyRate.message}</p>
                        )}
                      </div>
                    ) : (
                      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-md">
                        <DollarSign className="h-4 w-4 text-green-600" />
                        <span className="font-medium">${profile.hourlyRate}/hr</span>
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="availability">Availability Status</Label>
                    {isEditing ? (
                      <Select onValueChange={(value) => setValue('availability', value)}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="available">Available</SelectItem>
                          <SelectItem value="busy">Busy</SelectItem>
                          <SelectItem value="unavailable">Unavailable</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <div className="flex items-center space-x-2 p-3 bg-gray-50 rounded-md">
                        <Clock className="h-4 w-4 text-blue-600" />
                        <span className="font-medium capitalize">{profile.availability}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="bio">Professional Bio</Label>
                  {isEditing ? (
                    <Textarea
                      {...register('bio', { required: 'Bio is required' })}
                      placeholder="Tell clients about your experience and expertise..."
                      rows={4}
                    />
                  ) : (
                    <div className="p-3 bg-gray-50 rounded-md">
                      <p className="text-sm">{profile.bio}</p>
                    </div>
                  )}
                  {errors.bio && (
                    <p className="text-sm text-red-600">{errors.bio.message}</p>
                  )}
                </div>
              </CardContent>
            </Card>

            {isEditing && (
              <div className="flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  onClick={cancelEdit}
                  className="flex-1"
                >
                  <X className="mr-2 h-4 w-4" />
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={saving}
                  className="flex-1 bg-green-600 hover:bg-green-700"
                >
                  {saving ? (
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  ) : (
                    <Save className="mr-2 h-4 w-4" />
                  )}
                  Save Changes
                </Button>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  )
}