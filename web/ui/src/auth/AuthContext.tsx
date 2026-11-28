import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react"
import type { ReactNode } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"
import { api } from "@/api/endpoints"
import { getToken, setToken, setUnauthorizedHandler } from "@/api/http"
import type { MeInfo } from "@/api/types"
import i18n from "@/i18n"

// Login state for the whole app. The token itself stays inside api/http; this
// context only tracks who is logged in, so components can render accordingly.

interface AuthState {
  user: MeInfo | null
  // signedOut is true after an explicit logout. The login redirect only
  // remembers the page the user was on when the session ended some other way
  // (expiry, deep link without a session) — after a deliberate logout the
  // next person to sign in should start from the dashboard.
  signedOut: boolean
  login: (token: string, user: MeInfo) => void
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthState | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  const [user, setUser] = useState<MeInfo | null>(null)
  const [signedOut, setSignedOut] = useState(false)
  // A token restored from sessionStorage needs an /auth/me round trip before
  // the router can decide between the app and the login page.
  const [restoring, setRestoring] = useState(() => getToken() !== null)

  const login = useCallback((token: string, me: MeInfo) => {
    setToken(token)
    setUser(me)
    setSignedOut(false)
  }, [])

  const logout = useCallback(async () => {
    try {
      await api.auth.logout()
    } catch {
      // Logging out of an already-dead session is still logging out.
    }
    setToken(null)
    setUser(null)
    setSignedOut(true)
  }, [])

  useEffect(() => {
    // A 401 from any call means the token expired server-side; drop the local
    // state so the router shows the login page. Parallel requests all 401 at
    // once, so the toast is deduplicated by id.
    setUnauthorizedHandler(() => {
      setToken(null)
      setUser(null)
      toast.error(i18n.t("ui-relogin"), { id: "relogin" })
    })
    return () => setUnauthorizedHandler(null)
  }, [])

  // Leaving a session drops every cached query, so the next account to sign
  // in on this tab never sees the previous one's lists or dashboard. This
  // runs after the commit that unmounted the app pages, so no observer is
  // left to refetch with the dead token.
  const hadUser = useRef(false)
  useEffect(() => {
    if (user) hadUser.current = true
    else if (hadUser.current) {
      hadUser.current = false
      queryClient.clear()
    }
  }, [user, queryClient])

  useEffect(() => {
    if (!restoring) return
    api.auth
      .me()
      .then(setUser)
      .catch(() => setToken(null))
      .finally(() => setRestoring(false))
  }, [restoring])

  const value = useMemo(
    () => ({ user, signedOut, login, logout }),
    [user, signedOut, login, logout],
  )
  // Render nothing during the restore round trip — a flash of the login page
  // followed by an instant redirect looks like a logout.
  if (restoring) return null
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthState {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider")
  return ctx
}
