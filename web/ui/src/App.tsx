import { lazy, Suspense } from "react"
import { Navigate, Route, Routes, useLocation, useSearchParams } from "react-router-dom"
import { useAuth } from "@/auth/AuthContext"
import AppLayout from "@/layout/AppLayout"

// Every page is its own chunk: the login screen no longer downloads the whole
// admin UI, and each page loads on first visit. AppLayout stays in the main
// chunk and shows its own fallback around the outlet.
const LoginPage = lazy(() => import("@/pages/login/LoginPage"))
const RegisterPage = lazy(() => import("@/pages/login/RegisterPage"))
const DashboardPage = lazy(() => import("@/pages/dashboard/DashboardPage"))
const ClientsPage = lazy(() => import("@/pages/clients/ClientsPage"))
const ClientFormPage = lazy(() => import("@/pages/clients/ClientFormPage"))
const TunnelsPage = lazy(() => import("@/pages/tunnels/TunnelsPage"))
const TunnelFormPage = lazy(() => import("@/pages/tunnels/TunnelFormPage"))
const HostsPage = lazy(() => import("@/pages/hosts/HostsPage"))
const HostFormPage = lazy(() => import("@/pages/hosts/HostFormPage"))
const GlobalPage = lazy(() => import("@/pages/global/GlobalPage"))
const BansPage = lazy(() => import("@/pages/global/BansPage"))

// RedirectToLogin keeps the requested page (expired session, bookmarked deep
// link) so the login can return there. After an explicit logout it doesn't:
// whoever signs in next starts at the dashboard.
function RedirectToLogin() {
  const location = useLocation()
  const { signedOut } = useAuth()
  const from = location.pathname + location.search
  return (
    <Navigate to="/login" replace state={signedOut || from === "/" ? undefined : { from }} />
  )
}

// The sidebar's tunnel entries and the client list's jump links differ only in
// the query string, which would otherwise reuse the mounted list with its old
// page offset, search and sort. Keying on the filters gives each view a fresh
// list state.
function TunnelsRoute() {
  const [sp] = useSearchParams()
  return <TunnelsPage key={`${sp.get("type") ?? ""}|${sp.get("clientId") ?? ""}`} />
}

function HostsRoute() {
  const [sp] = useSearchParams()
  return <HostsPage key={sp.get("clientId") ?? ""} />
}

export default function App() {
  const { user } = useAuth()

  if (!user) {
    return (
      <Suspense fallback={null}>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="*" element={<RedirectToLogin />} />
        </Routes>
      </Suspense>
    )
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/clients" element={<ClientsPage />} />
        <Route path="/clients/new" element={<ClientFormPage />} />
        <Route path="/clients/:id/edit" element={<ClientFormPage />} />
        <Route path="/tunnels" element={<TunnelsRoute />} />
        <Route path="/tunnels/new" element={<TunnelFormPage />} />
        <Route path="/tunnels/:id/edit" element={<TunnelFormPage />} />
        <Route path="/hosts" element={<HostsRoute />} />
        <Route path="/hosts/new" element={<HostFormPage />} />
        <Route path="/hosts/:id/edit" element={<HostFormPage />} />
        <Route path="/global" element={<GlobalPage />} />
        <Route path="/bans" element={<BansPage />} />
        <Route path="*" element={<Navigate to="/dashboard" replace />} />
      </Route>
    </Routes>
  )
}
