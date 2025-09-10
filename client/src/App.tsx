import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import { ThemeProvider } from "./components/ui/theme-provider"
import { Toaster } from "./components/ui/toaster"
import { AuthProvider } from "./contexts/AuthContext"
import { Login } from "./pages/Login"
import { Register } from "./pages/Register"
import { ProtectedRoute } from "./components/ProtectedRoute"
import { Layout } from "./components/Layout"
import { BlankPage } from "./pages/BlankPage"
import { ClientDashboard } from "./pages/client/ClientDashboard"
import { EngineerDashboard } from "./pages/engineer/EngineerDashboard"
import { AdminDashboard } from "./pages/admin/AdminDashboard"
import { RequestEngineer } from "./pages/client/RequestEngineer"
import { ActiveContracts } from "./pages/client/ActiveContracts"
import { TimeTracking } from "./pages/engineer/TimeTracking"
import { EngineerProfile } from "./pages/engineer/EngineerProfile"
import { ManageEngineers } from "./pages/admin/ManageEngineers"
import { ManageClients } from "./pages/admin/ManageClients"
import { BillingOverview } from "./pages/admin/BillingOverview"

function App() {
  return (
    <AuthProvider>
      <ThemeProvider defaultTheme="light" storageKey="ui-theme">
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
              <Route index element={<ClientDashboard />} />
              <Route path="client/dashboard" element={<ClientDashboard />} />
              <Route path="client/request-engineer" element={<RequestEngineer />} />
              <Route path="client/contracts" element={<ActiveContracts />} />
              <Route path="engineer/dashboard" element={<EngineerDashboard />} />
              <Route path="engineer/time-tracking" element={<TimeTracking />} />
              <Route path="engineer/profile" element={<EngineerProfile />} />
              <Route path="admin/dashboard" element={<AdminDashboard />} />
              <Route path="admin/engineers" element={<ManageEngineers />} />
              <Route path="admin/clients" element={<ManageClients />} />
              <Route path="admin/billing" element={<BillingOverview />} />
            </Route>
            <Route path="*" element={<BlankPage />} />
          </Routes>
        </Router>
        <Toaster />
      </ThemeProvider>
    </AuthProvider>
  )
}

export default App