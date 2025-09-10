import { useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { cn } from "@/lib/utils"
import { 
  LayoutDashboard, 
  Users, 
  Clock, 
  FileText, 
  Settings, 
  UserPlus,
  Building2,
  CreditCard,
  User,
  Timer,
  Briefcase
} from "lucide-react"
import { Button } from "./ui/button"
import { ScrollArea } from "./ui/scroll-area"
import { Separator } from "./ui/separator"

const clientNavItems = [
  { title: "Dashboard", href: "/client/dashboard", icon: LayoutDashboard },
  { title: "Request Engineer", href: "/client/request-engineer", icon: UserPlus },
  { title: "Active Contracts", href: "/client/contracts", icon: Briefcase },
]

const engineerNavItems = [
  { title: "Dashboard", href: "/engineer/dashboard", icon: LayoutDashboard },
  { title: "Time Tracking", href: "/engineer/time-tracking", icon: Timer },
  { title: "Profile", href: "/engineer/profile", icon: User },
]

const adminNavItems = [
  { title: "Dashboard", href: "/admin/dashboard", icon: LayoutDashboard },
  { title: "Manage Engineers", href: "/admin/engineers", icon: Users },
  { title: "Manage Clients", href: "/admin/clients", icon: Building2 },
  { title: "Billing Overview", href: "/admin/billing", icon: CreditCard },
]

export function Sidebar() {
  const location = useLocation()
  const [userRole] = useState("client") // This would come from auth context in real app

  const getNavItems = () => {
    switch (userRole) {
      case "engineer":
        return engineerNavItems
      case "admin":
        return adminNavItems
      default:
        return clientNavItems
    }
  }

  const navItems = getNavItems()

  return (
    <div className="fixed left-0 top-16 z-40 h-[calc(100vh-4rem)] w-64 border-r bg-white/80 backdrop-blur-md dark:bg-gray-900/80">
      <ScrollArea className="h-full py-6">
        <div className="px-3">
          <div className="mb-6">
            <h2 className="mb-2 px-4 text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
              Aurora Engineering
            </h2>
            <div className="px-4 text-sm text-gray-600 dark:text-gray-400 capitalize">
              {userRole} Portal
            </div>
          </div>
          <Separator className="mb-4" />
          <div className="space-y-1">
            {navItems.map((item) => (
              <Button
                key={item.href}
                variant={location.pathname === item.href ? "secondary" : "ghost"}
                className={cn(
                  "w-full justify-start",
                  location.pathname === item.href && "bg-blue-100 text-blue-900 dark:bg-blue-900 dark:text-blue-100"
                )}
                asChild
              >
                <Link to={item.href}>
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Link>
              </Button>
            ))}
          </div>
        </div>
      </ScrollArea>
    </div>
  )
}