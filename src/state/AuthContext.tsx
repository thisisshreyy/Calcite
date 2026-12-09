/* eslint-disable react-refresh/only-export-components */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react"
import {
  applyUnifiedWorkspace,
  getUnifiedWorkspace,
  type UnifiedWorkspace,
} from "@/lib/storage"
import { Capacitor } from "@capacitor/core"
import { useCalcite } from "./CalciteStore"

export type AuthProviderKind = "google" | "password" | "demo"

export type AuthUser = {
  id: string
  email: string
  name: string
  picture?: string
  authProvider?: AuthProviderKind
  hasPassword?: boolean
}

export type AuthResult = {
  ok: boolean
  error?: string
}

export type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "error"

type AuthContextValue = {
  user: AuthUser | null
  token: string | null
  isLoading: boolean
  syncStatus: SyncStatus
  lastSyncedAt: string | null
  syncError: string | null
  googleClientId: string
  setGoogleClientId: (id: string) => void
  customApiUrl: string
  setCustomApiUrl: (url: string) => void
  loginWithGoogle: (credential: string) => Promise<AuthResult>
  loginWithDemo: (email?: string, name?: string) => Promise<AuthResult>
  loginWithPassword: (email: string, password: string) => Promise<AuthResult>
  registerWithPassword: (
    email: string,
    password: string,
    name?: string,
  ) => Promise<AuthResult>
  setAccountPassword: (
    newPassword: string,
    currentPassword?: string,
  ) => Promise<AuthResult>
  logout: (clearLocal?: boolean) => void
  syncNow: (forceUpload?: boolean) => Promise<void>
  restoreFromCloud: (overrideToken?: string) => Promise<boolean>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

const AUTH_TOKEN_KEY = "calcite_auth_token"
const AUTH_USER_KEY = "calcite_auth_user"
const GOOGLE_CLIENT_ID_KEY = "calcite_google_client_id"
const CUSTOM_API_URL_KEY = "calcite_custom_api_url"
const LAST_SYNCED_KEY = "calcite_last_synced_at"

export const DEFAULT_PRODUCTION_API_URL = "https://calcite.onrender.com"
export const DEFAULT_GOOGLE_CLIENT_ID =
  "484659110076-3lm1h4b4tdv55928460u0e71q4djhtft.apps.googleusercontent.com"

// Configurable API URL for standalone/static deployment
export const getApiBaseUrl = (): string => {
  const custom = localStorage.getItem(CUSTOM_API_URL_KEY)
  if (custom && custom.trim()) {
    return custom.trim().replace(/\/+$/, "")
  }
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, "")
  }

  // 1. Android APK (Capacitor native platform) -> ALWAYS connect to live Render backend
  if (Capacitor.isNativePlatform()) {
    return DEFAULT_PRODUCTION_API_URL
  }

  // 2. Local development on PC with active port (e.g. localhost:5173 / localhost:3000)
  if (
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") &&
    window.location.port !== ""
  ) {
    return ""
  }

  // 3. GitHub Pages, friend's phone browser, or any domain outside render.com:
  if (
    typeof window !== "undefined" &&
    !window.location.hostname.includes("onrender.com")
  ) {
    return DEFAULT_PRODUCTION_API_URL
  }

  // 4. Running directly on Render (same origin):
  return ""
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { state, dispatch } = useCalcite()
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem(AUTH_TOKEN_KEY)
  })
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(AUTH_USER_KEY)
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })
  const [googleClientId, setGoogleClientIdState] = useState<string>(() => {
    const saved = localStorage.getItem(GOOGLE_CLIENT_ID_KEY)?.trim()
    return (
      (saved && saved.includes(".apps.googleusercontent.com") ? saved : "") ||
      import.meta.env.VITE_GOOGLE_CLIENT_ID ||
      DEFAULT_GOOGLE_CLIENT_ID
    )
  })
  const [customApiUrl, setCustomApiUrlState] = useState<string>(() => {
    return localStorage.getItem(CUSTOM_API_URL_KEY) || ""
  })
  const [syncStatus, setSyncStatus] = useState<SyncStatus>("idle")
  const [lastSyncedAt, setLastSyncedAt] = useState<string | null>(() => {
    return localStorage.getItem(LAST_SYNCED_KEY)
  })
  const [syncError, setSyncError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const syncTimeoutRef = useRef<number | null>(null)
  const isInitialLoadRef = useRef(true)

  const setGoogleClientId = useCallback((id: string) => {
    setGoogleClientIdState(id)
    if (id) {
      localStorage.setItem(GOOGLE_CLIENT_ID_KEY, id)
    } else {
      localStorage.removeItem(GOOGLE_CLIENT_ID_KEY)
    }
  }, [])

  const setCustomApiUrl = useCallback((url: string) => {
    const trimmed = url.trim()
    setCustomApiUrlState(trimmed)
    if (trimmed) {
      localStorage.setItem(CUSTOM_API_URL_KEY, trimmed)
    } else {
      localStorage.removeItem(CUSTOM_API_URL_KEY)
    }
  }, [])

  // Verify stored token on initial load
  useEffect(() => {
    const verifySession = async () => {
      if (!token) {
        setIsLoading(false)
        return
      }

      try {
        const response = await fetch(`${getApiBaseUrl()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        })

        if (response.ok) {
          const data = await response.json()
          setUser(data.user)
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user))
          if (data.cloudUpdatedAt) {
            setLastSyncedAt(data.cloudUpdatedAt)
            localStorage.setItem(LAST_SYNCED_KEY, data.cloudUpdatedAt)
          }
          setSyncStatus("synced")
        } else {
          // Token expired or invalid
          setToken(null)
          setUser(null)
          localStorage.removeItem(AUTH_TOKEN_KEY)
          localStorage.removeItem(AUTH_USER_KEY)
        }
      } catch (err) {
        console.warn("Could not verify session with backend, continuing in offline mode:", err)
        setSyncStatus("offline")
      } finally {
        setIsLoading(false)
      }
    }

    verifySession()
  }, [token])

  // Load server auth configuration (e.g. GOOGLE_CLIENT_ID configured on backend)
  useEffect(() => {
    if (googleClientId) return

    let cancelled = false
    fetch(`${getApiBaseUrl()}/api/auth/config`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.googleClientId) {
          setGoogleClientIdState(String(data.googleClientId))
        }
      })
      .catch(() => {
        // Offline or local backend unreachable
      })

    return () => {
      cancelled = true
    }
  }, [googleClientId, customApiUrl])

  // Core sync function to upload local state to cloud
  const pushToCloud = useCallback(
    async (authToken: string, customWorkspace?: UnifiedWorkspace) => {
      try {
        setSyncStatus("syncing")
        setSyncError(null)

        const workspace = customWorkspace || getUnifiedWorkspace(state)

        const response = await fetch(`${getApiBaseUrl()}/api/sync`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({
            data: workspace,
            version: workspace.version,
          }),
        })

        if (!response.ok) {
          throw new Error(`Sync failed with status: ${response.status}`)
        }

        const result = await response.json()
        const now = result.updatedAt || new Date().toISOString()
        setLastSyncedAt(now)
        localStorage.setItem(LAST_SYNCED_KEY, now)
        setSyncStatus("synced")
      } catch (err) {
        console.warn("Cloud sync error, local data remains safe:", err)
        setSyncStatus("offline")
        setSyncError(err instanceof Error ? err.message : "Sync failed")
      }
    },
    [state]
  )

  // Download cloud data and hydrate local state
  const restoreFromCloud = useCallback(
    async (overrideToken?: string): Promise<boolean> => {
      const activeToken = overrideToken || token
      if (!activeToken) return false

      try {
        setSyncStatus("syncing")
        const response = await fetch(`${getApiBaseUrl()}/api/sync`, {
          headers: { Authorization: `Bearer ${activeToken}` },
        })

        if (!response.ok) {
          throw new Error("Failed to fetch cloud workspace")
        }

        const result = await response.json()
        if (result.data) {
          const cloudWorkspace = result.data as UnifiedWorkspace
          applyUnifiedWorkspace(cloudWorkspace)

          if (cloudWorkspace.state) {
            dispatch({ type: "state/hydrate", state: cloudWorkspace.state })
          }

          const now = result.updatedAt || new Date().toISOString()
          setLastSyncedAt(now)
          localStorage.setItem(LAST_SYNCED_KEY, now)
          setSyncStatus("synced")
          return true
        }

        setSyncStatus("synced")
        return false
      } catch (err) {
        console.error("Error restoring from cloud:", err)
        setSyncStatus("error")
        setSyncError(err instanceof Error ? err.message : "Restore failed")
        return false
      }
    },
    [token, dispatch],
  )

  // Shared auth completion flow (stores session + syncs workspace)
  const completeAuthRequest = useCallback(
    async (
      endpoint: string,
      payload: Record<string, unknown>,
      fallbackError: string,
    ): Promise<AuthResult> => {
      try {
        setSyncError(null)

        const response = await fetch(`${getApiBaseUrl()}${endpoint}`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        })

        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          const message =
            typeof data.error === "string" ? data.error : fallbackError
          setSyncError(message)
          return { ok: false, error: message }
        }

        setToken(data.token)
        setUser(data.user)
        localStorage.setItem(AUTH_TOKEN_KEY, data.token)
        localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user))

        if (data.hasCloudData) {
          await restoreFromCloud(data.token)
        } else {
          await pushToCloud(data.token)
        }

        return { ok: true }
      } catch (err) {
        const message =
          err instanceof Error && err.message !== "Failed to fetch"
            ? err.message
            : "Could not reach sync server. Make sure the backend is running."
        setSyncError(message)
        return { ok: false, error: message }
      }
    },
    [pushToCloud, restoreFromCloud],
  )

  const loginWithGoogle = useCallback(
    (credential: string) =>
      completeAuthRequest(
        "/api/auth/google",
        { credential },
        "Google sign-in failed",
      ),
    [completeAuthRequest],
  )

  const loginWithDemo = useCallback(
    (email = "calcite.user@gmail.com", name = "Calcite User") =>
      completeAuthRequest(
        "/api/auth/google",
        { demo: true, email, name },
        "Quick sign-in failed",
      ),
    [completeAuthRequest],
  )

  const loginWithPassword = useCallback(
    (email: string, password: string) =>
      completeAuthRequest(
        "/api/auth/login",
        { email, password },
        "Invalid email or password",
      ),
    [completeAuthRequest],
  )

  const registerWithPassword = useCallback(
    (email: string, password: string, name?: string) =>
      completeAuthRequest(
        "/api/auth/register",
        { email, password, name },
        "Failed to create account",
      ),
    [completeAuthRequest],
  )

  const setAccountPassword = useCallback(
    async (
      newPassword: string,
      currentPassword?: string,
    ): Promise<AuthResult> => {
      if (!token) {
        return { ok: false, error: "You must be signed in first" }
      }

      try {
        const response = await fetch(`${getApiBaseUrl()}/api/auth/password`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ newPassword, currentPassword }),
        })

        const data = await response.json().catch(() => ({}))
        if (!response.ok) {
          return {
            ok: false,
            error:
              typeof data.error === "string"
                ? data.error
                : "Could not update password",
          }
        }

        if (data.user) {
          setUser(data.user)
          localStorage.setItem(AUTH_USER_KEY, JSON.stringify(data.user))
        }
        return { ok: true }
      } catch {
        return { ok: false, error: "Could not reach server to update password" }
      }
    },
    [token],
  )

  const logout = useCallback((clearLocal = false) => {
    setToken(null)
    setUser(null)
    setSyncStatus("idle")
    setLastSyncedAt(null)
    localStorage.removeItem(AUTH_TOKEN_KEY)
    localStorage.removeItem(AUTH_USER_KEY)
    localStorage.removeItem(LAST_SYNCED_KEY)

    if (clearLocal) {
      window.location.reload()
    }
  }, [])

  const syncNow = useCallback(
    async (forceUpload = false) => {
      if (!token) return
      if (forceUpload) {
        await pushToCloud(token)
      } else {
        await restoreFromCloud()
      }
    },
    [token, pushToCloud, restoreFromCloud]
  )

  // Auto-sync debounced when state changes
  useEffect(() => {
    if (isInitialLoadRef.current) {
      isInitialLoadRef.current = false
      return
    }

    if (!token) {
      return
    }

    if (syncTimeoutRef.current) {
      window.clearTimeout(syncTimeoutRef.current)
    }

    syncTimeoutRef.current = window.setTimeout(() => {
      pushToCloud(token)
    }, 1500)

    return () => {
      if (syncTimeoutRef.current) {
        window.clearTimeout(syncTimeoutRef.current)
      }
    }
  }, [state, token, pushToCloud])

  // Listen to network status
  useEffect(() => {
    const handleOnline = () => {
      if (token) {
        pushToCloud(token)
      }
    }
    const handleOffline = () => {
      setSyncStatus("offline")
    }

    window.addEventListener("online", handleOnline)
    window.addEventListener("offline", handleOffline)
    return () => {
      window.removeEventListener("online", handleOnline)
      window.removeEventListener("offline", handleOffline)
    }
  }, [token, pushToCloud])

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isLoading,
        syncStatus,
        lastSyncedAt,
        syncError,
        googleClientId,
        setGoogleClientId,
        customApiUrl,
        setCustomApiUrl,
        loginWithGoogle,
        loginWithDemo,
        loginWithPassword,
        registerWithPassword,
        setAccountPassword,
        logout,
        syncNow,
        restoreFromCloud,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) {
    throw new Error("useAuth must be used inside AuthProvider")
  }
  return value
}
