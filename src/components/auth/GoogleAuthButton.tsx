import { useEffect, useRef, useState, type FormEvent } from "react"
import { createPortal } from "react-dom"
import {
  Check,
  CloudOff,
  CloudUpload,
  ExternalLink,
  Eye,
  EyeOff,
  HelpCircle,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  UserPlus,
  X,
} from "lucide-react"

import { useAuth } from "@/state/AuthContext"

type GoogleAuthButtonProps = {
  compact?: boolean
  iconOnly?: boolean
  showDemoOption?: boolean
}

type AuthTab = "signin" | "register" | "quick"

function GoogleLogo({ className = "h-4 w-4" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
      />
    </svg>
  )
}

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string
            callback: (response: { credential: string }) => void
            auto_select?: boolean
          }) => void
          renderButton: (
            element: HTMLElement,
            config: {
              theme?: "outline" | "filled_blue" | "filled_black"
              size?: "large" | "medium" | "small"
              text?: "signin_with" | "signup_with" | "continue_with"
              shape?: "rectangular" | "pill" | "circle"
              width?: number
            },
          ) => void
          prompt: () => void
        }
      }
    }
  }
}

export function GoogleAuthButton({
  compact = false,
  iconOnly = false,
  showDemoOption = true,
}: GoogleAuthButtonProps) {
  const {
    user,
    isLoading,
    syncStatus,
    googleClientId,
    setGoogleClientId,
    loginWithGoogle,
    loginWithPassword,
    registerWithPassword,
    loginWithDemo,
    setAccountPassword,
    syncNow,
    logout,
  } = useAuth()

  const [showLoginModal, setShowLoginModal] = useState(false)
  const [showAccountModal, setShowAccountModal] = useState(false)
  const [activeTab, setActiveTab] = useState<AuthTab>("signin")
  const [showConfig, setShowConfig] = useState(false)
  const [clientIdInput, setClientIdInput] = useState(googleClientId)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const [emailInput, setEmailInput] = useState("")
  const [passwordInput, setPasswordInput] = useState("")
  const [nameInput, setNameInput] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [copiedOrigin, setCopiedOrigin] = useState(false)

  const [showPasswordForm, setShowPasswordForm] = useState(false)
  const [currentPw, setCurrentPw] = useState("")
  const [newPw, setNewPw] = useState("")
  const [pwFeedback, setPwFeedback] = useState("")
  const [pwBusy, setPwBusy] = useState(false)

  const googleBtnRef = useRef<HTMLDivElement>(null)

  // Preload Google Identity Services script on mount
  useEffect(() => {
    const existingScript = document.getElementById("google-gsi-client")
    if (!existingScript) {
      const script = document.createElement("script")
      script.id = "google-gsi-client"
      script.src = "https://accounts.google.com/gsi/client"
      script.async = true
      script.defer = true
      document.body.appendChild(script)
    }
  }, [])

  // Close modals on Escape
  useEffect(() => {
    if (!showLoginModal && !showAccountModal) return
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setShowLoginModal(false)
        setShowAccountModal(false)
      }
    }
    window.addEventListener("keydown", handleKey)
    return () => window.removeEventListener("keydown", handleKey)
  }, [showLoginModal, showAccountModal])

  // Initialize official Google button whenever Client ID & modal are ready
  useEffect(() => {
    if (!googleClientId || !showLoginModal) return

    const checkGsi = setInterval(() => {
      if (window.google?.accounts?.id && googleBtnRef.current) {
        clearInterval(checkGsi)
        try {
          window.google.accounts.id.initialize({
            client_id: googleClientId,
            callback: async (response) => {
              if (!response.credential) return
              setIsSubmitting(true)
              setErrorMsg("")
              const res = await loginWithGoogle(response.credential)
              setIsSubmitting(false)
              if (res.ok) {
                setShowLoginModal(false)
              } else {
                setErrorMsg(res.error || "Google sign-in failed")
              }
            },
            auto_select: false,
          })

          googleBtnRef.current.innerHTML = ""
          window.google.accounts.id.renderButton(googleBtnRef.current, {
            theme: "filled_black",
            size: "large",
            shape: "pill",
            text: "continue_with",
            width: 340,
          })
        } catch (err) {
          console.error("Google Identity Services initialization error:", err)
        }
      }
    }, 150)

    return () => clearInterval(checkGsi)
  }, [googleClientId, showLoginModal, loginWithGoogle])

  const handleSaveClientId = () => {
    const trimmed = clientIdInput.trim()
    setGoogleClientId(trimmed)
    setShowConfig(false)
  }

  const handleCopyOrigin = () => {
    const origin = window.location.origin
    navigator.clipboard?.writeText(origin)
    setCopiedOrigin(true)
    setTimeout(() => setCopiedOrigin(false), 2000)
  }

  const switchTab = (tab: AuthTab) => {
    setActiveTab(tab)
    setErrorMsg("")
  }

  const handleFormSubmit = async (e: FormEvent) => {
    e.preventDefault()
    const email = emailInput.trim().toLowerCase()
    if (!email || !email.includes("@")) {
      setErrorMsg("Please enter a valid Gmail or email address")
      return
    }

    setErrorMsg("")
    setIsSubmitting(true)

    let result: { ok: boolean; error?: string }

    if (activeTab === "signin") {
      if (!passwordInput) {
        setIsSubmitting(false)
        setErrorMsg("Please enter your password")
        return
      }
      result = await loginWithPassword(email, passwordInput)
    } else if (activeTab === "register") {
      if (passwordInput.length < 6) {
        setIsSubmitting(false)
        setErrorMsg("Password must be at least 6 characters long")
        return
      }
      const name = nameInput.trim() || email.split("@")[0]
      result = await registerWithPassword(email, passwordInput, name)
    } else {
      const name = nameInput.trim() || email.split("@")[0]
      result = await loginWithDemo(email, name)
    }

    setIsSubmitting(false)

    if (result.ok) {
      setShowLoginModal(false)
      setPasswordInput("")
      setErrorMsg("")
    } else {
      setErrorMsg(result.error || "Authentication failed")
    }
  }

  const handleSaveNewPassword = async (e: FormEvent) => {
    e.preventDefault()
    if (newPw.length < 6) {
      setPwFeedback("Password must be at least 6 characters")
      return
    }
    setPwBusy(true)
    setPwFeedback("")
    const res = await setAccountPassword(newPw, currentPw || undefined)
    setPwBusy(false)
    if (res.ok) {
      setPwFeedback("Password saved cleanly!")
      setCurrentPw("")
      setNewPw("")
      setTimeout(() => {
        setShowPasswordForm(false)
        setPwFeedback("")
      }, 1400)
    } else {
      setPwFeedback(res.error || "Could not update password")
    }
  }

  if (isLoading) {
    if (iconOnly) {
      return (
        <div className="flex justify-center py-1">
          <Loader2 className="h-4 w-4 animate-spin text-[#9B6CFF]" />
        </div>
      )
    }
    return (
      <div className="flex items-center gap-2 text-xs text-[#777080]">
        <Loader2 className="h-4 w-4 animate-spin text-[#9B6CFF]" />
        <span>Connecting…</span>
      </div>
    )
  }

  if (user) {
    const providerLabel =
      user.authProvider === "google"
        ? "Google Verified"
        : user.authProvider === "password" || user.hasPassword
          ? "Password Protected"
          : "Quick Sync"

    const accountModal =
      showAccountModal && typeof document !== "undefined"
        ? createPortal(
            <div
              onClick={() => setShowAccountModal(false)}
              className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            >
              <div
                onClick={(e) => e.stopPropagation()}
                className="calcite-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-6 shadow-2xl"
              >
                <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                  <div className="flex items-center gap-3">
                    {user.picture ? (
                      <img
                        src={user.picture}
                        alt={user.name}
                        className="h-10 w-10 rounded-full border border-[#2B213A] object-cover"
                      />
                    ) : (
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#21172F] text-sm font-semibold text-[#C7A6FF]">
                        {user.name.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[#F4F0FF]">
                        {user.name}
                      </p>
                      <p className="truncate text-xs text-[#9A91AA]">
                        {user.email}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAccountModal(false)}
                    className="rounded-lg p-1.5 text-[#777080] hover:bg-[#21172F] hover:text-[#F4F0FF]"
                  >
                    <X size={18} />
                  </button>
                </div>

                <div className="mt-4 flex items-center justify-between rounded-xl border border-white/[0.06] bg-[#0F0B17] px-3.5 py-2.5 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-[#9A91AA]">
                    <ShieldCheck size={14} className="text-[#9B6CFF]" />
                    {providerLabel}
                  </span>
                  <span
                    className={`font-medium ${
                      syncStatus === "offline"
                        ? "text-amber-400"
                        : "text-emerald-400"
                    }`}
                  >
                    {syncStatus === "syncing"
                      ? "Syncing…"
                      : syncStatus === "offline"
                        ? "Offline mode"
                        : "Cloud Synced"}
                  </span>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => syncNow(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2B213A] bg-[#1C1628] px-3 py-2 text-xs font-medium text-[#F4F0FF] transition hover:border-[#9B6CFF]"
                  >
                    <CloudUpload size={14} />
                    Push Sync
                  </button>
                  <button
                    type="button"
                    onClick={() => syncNow(false)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#2B213A] bg-[#1C1628] px-3 py-2 text-xs font-medium text-[#F4F0FF] transition hover:border-[#9B6CFF]"
                  >
                    <RefreshCw size={14} />
                    Pull Sync
                  </button>
                </div>

                {/* Set / Change Password */}
                <div className="mt-4 border-t border-white/[0.08] pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPasswordForm((prev) => !prev)
                      setPwFeedback("")
                    }}
                    className="flex w-full items-center justify-between rounded-xl border border-white/[0.06] bg-[#0F0B17] px-3.5 py-2.5 text-xs text-[#DCD5E7] transition hover:border-[#9B6CFF]/50"
                  >
                    <span className="inline-flex items-center gap-2">
                      <KeyRound size={14} className="text-[#9B6CFF]" />
                      <span>
                        {user.hasPassword ? "Change account password" : "Add a password to this account"}
                      </span>
                    </span>
                    <span className="text-[11px] text-[#777080]">
                      {showPasswordForm ? "Close" : "Edit"}
                    </span>
                  </button>

                  {showPasswordForm && (
                    <form onSubmit={handleSaveNewPassword} className="mt-3 space-y-2.5">
                      {user.hasPassword && (
                        <input
                          type="password"
                          value={currentPw}
                          onChange={(e) => setCurrentPw(e.target.value)}
                          placeholder="Current password"
                          className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] px-3.5 py-2 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
                        />
                      )}
                      <input
                        type="password"
                        value={newPw}
                        onChange={(e) => setNewPw(e.target.value)}
                        placeholder="New password (min 6 characters)"
                        className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] px-3.5 py-2 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
                      />
                      {pwFeedback && (
                        <p className="text-xs text-[#C7A6FF]">{pwFeedback}</p>
                      )}
                      <button
                        type="submit"
                        disabled={pwBusy}
                        className="w-full rounded-xl bg-[#9B6CFF] py-2 text-xs font-semibold text-[#0B0812] hover:bg-[#8B56FF] disabled:opacity-50"
                      >
                        {pwBusy ? "Saving…" : "Save Password"}
                      </button>
                    </form>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setShowAccountModal(false)
                    logout(false)
                  }}
                  className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-[#563049] bg-[#21131D] py-2.5 text-xs font-medium text-[#FFB4D8] transition hover:bg-[#2A1724]"
                >
                  <LogOut size={14} />
                  <span>Sign Out</span>
                </button>
              </div>
            </div>,
            document.body,
          )
        : null

    if (iconOnly) {
      return (
        <>
          <button
            type="button"
            onClick={() => setShowAccountModal(true)}
            title={`${user.name} (${syncStatus}) — Account & Sync`}
            aria-label={`${user.name} — Open account menu`}
            className="relative mx-auto flex h-10 w-10 items-center justify-center rounded-xl border border-[#2B213A] bg-[#14101D] transition hover:border-[#9B6CFF]"
          >
            {user.picture ? (
              <img
                src={user.picture}
                alt={user.name}
                className="h-7 w-7 rounded-full border border-[#2B213A] object-cover"
              />
            ) : (
              <div className="flex h-7 w-7 items-center justify-center rounded-full bg-[#21172F] text-xs font-semibold text-[#9B6CFF]">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <span
              aria-hidden="true"
              className={`absolute right-1 bottom-1 h-2 w-2 rounded-full border border-[#0A0710] ${
                syncStatus === "offline" ? "bg-amber-400" : "bg-emerald-400"
              }`}
            />
          </button>
          {accountModal}
        </>
      )
    }

    if (compact) {
      return (
        <>
          <div className="flex items-center gap-2 rounded-xl border border-[#2B213A] bg-[#14101D] p-2.5">
            <button
              type="button"
              onClick={() => setShowAccountModal(true)}
              className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
              title="Manage account & password"
            >
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="h-8 w-8 rounded-full border border-[#2B213A] object-cover"
                />
              ) : (
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#21172F] text-xs font-semibold text-[#9B6CFF]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs font-medium text-[#F4F0FF]">
                  {user.name}
                </p>
                <div className="flex items-center gap-1 text-[10px] text-[#777080]">
                  {syncStatus === "syncing" && (
                    <>
                      <Loader2 className="h-2.5 w-2.5 animate-spin text-[#9B6CFF]" />
                      <span>Syncing…</span>
                    </>
                  )}
                  {syncStatus === "synced" && (
                    <>
                      <Check className="h-2.5 w-2.5 text-emerald-400" />
                      <span>Synced</span>
                    </>
                  )}
                  {syncStatus === "offline" && (
                    <>
                      <CloudOff className="h-2.5 w-2.5 text-amber-400" />
                      <span>Local only</span>
                    </>
                  )}
                  {syncStatus === "idle" && (
                    <>
                      <Check className="h-2.5 w-2.5 text-emerald-400" />
                      <span>Active</span>
                    </>
                  )}
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => logout(false)}
              title="Sign out"
              aria-label="Sign out"
              className="rounded p-1 text-[#777080] transition hover:bg-[#251724] hover:text-[#FF7AB8]"
            >
              <LogOut size={14} />
            </button>
          </div>
          {accountModal}
        </>
      )
    }

    return (
      <>
        <div className="rounded-2xl border border-[#2B213A] bg-[#0F0B17] p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              {user.picture ? (
                <img
                  src={user.picture}
                  alt={user.name}
                  className="h-10 w-10 rounded-full border border-[#2B213A] object-cover"
                />
              ) : (
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#21172F] text-sm font-semibold text-[#9B6CFF]">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-medium text-[#F4F0FF]">{user.name}</p>
                  <span className="rounded-md bg-[#21172F] px-2 py-0.5 text-[10px] font-medium text-[#C7A6FF]">
                    {providerLabel}
                  </span>
                </div>
                <p className="text-xs text-[#777080]">{user.email}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAccountModal(true)}
                className="flex items-center gap-1.5 rounded-xl border border-[#2B213A] bg-[#1C1628] px-3 py-2 text-xs text-[#DCD5E7] transition hover:border-[#9B6CFF]"
              >
                <KeyRound size={13} />
                <span>{user.hasPassword ? "Password" : "Set Password"}</span>
              </button>
              <button
                type="button"
                onClick={() => logout(false)}
                className="flex items-center gap-1.5 rounded-xl border border-[#2B213A] bg-[#1C1628] px-3 py-2 text-xs text-[#777080] transition hover:border-[#FF7AB8] hover:text-[#FF7AB8]"
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </div>
        {accountModal}
      </>
    )
  }

  const loginModal =
    showLoginModal && typeof document !== "undefined"
      ? createPortal(
          <div
            onClick={() => setShowLoginModal(false)}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="calcite-card max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl p-6 shadow-2xl"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-white/[0.08] pb-3.5">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#21172F]">
                    <GoogleLogo className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#F4F0FF]">
                      Sign In to Calcite
                    </h3>
                    <p className="text-xs text-[#9A91AA]">
                      Cloud sync across desktop & Android
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowLoginModal(false)}
                  className="rounded-lg p-1.5 text-[#777080] hover:bg-[#21172F] hover:text-[#F4F0FF]"
                >
                  <X size={18} />
                </button>
              </div>

              {/* SECTION 1: Google / Gmail OAuth */}
              <div className="mt-5 space-y-3">
                {googleClientId ? (
                  <div>
                    <p className="mb-2.5 text-center text-xs text-[#9A91AA]">
                      Sign in cleanly with your verified Gmail account:
                    </p>
                    <div
                      ref={googleBtnRef}
                      className="flex min-h-[44px] justify-center"
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setClientIdInput(googleClientId)
                      setShowConfig((prev) => !prev)
                    }}
                    className="flex w-full items-center justify-center gap-3 rounded-xl border border-[#3A2D4F] bg-[#1B1327] py-3 text-sm font-medium text-[#F4F0FF] transition hover:border-[#9B6CFF] hover:bg-[#231834]"
                  >
                    <GoogleLogo className="h-5 w-5" />
                    <span>Continue with Google (Gmail)</span>
                  </button>
                )}

                {showConfig && (
                  <div className="rounded-xl border border-[#3B2956] bg-[#0F0B17] p-4 text-xs text-[#9A91AA]">
                    <div className="mb-1.5 flex items-center gap-2 font-medium text-[#F4F0FF]">
                      <KeyRound size={15} className="text-[#9B6CFF]" />
                      <span>Enable 1-Tap Google Sign-In</span>
                    </div>
                    <p className="text-[11px] leading-relaxed text-[#777080]">
                      Create a free Web Application OAuth Client ID in Google
                      Cloud Console and add this origin under{" "}
                      <span className="text-[#DCD5E7]">
                        Authorized JavaScript origins
                      </span>
                      :
                    </p>

                    <div className="mt-3 space-y-2 text-[11px]">
                      <div className="flex items-center justify-between rounded-lg border border-[#211A2B] bg-[#14101D] p-2">
                        <span className="text-[#777080]">Origin:</span>
                        <button
                          type="button"
                          onClick={handleCopyOrigin}
                          className="flex items-center gap-1.5 font-mono text-[#C7A6FF] hover:underline"
                        >
                          <span>{window.location.origin}</span>
                          <span className="text-[10px] text-emerald-400">
                            {copiedOrigin ? "✓ Copied" : "Copy"}
                          </span>
                        </button>
                      </div>

                      <a
                        href="https://console.cloud.google.com/apis/credentials"
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 text-[#9B6CFF] hover:underline"
                      >
                        <span>Open Google Cloud Credentials</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <input
                        type="text"
                        value={clientIdInput}
                        onChange={(e) => setClientIdInput(e.target.value)}
                        placeholder="Paste Client ID (...apps.googleusercontent.com)"
                        className="min-w-0 flex-1 rounded-lg border border-[#2B213A] bg-[#14101D] px-2.5 py-2 text-xs text-[#F4F0FF] outline-none focus:border-[#9B6CFF]"
                      />
                      <button
                        type="button"
                        onClick={handleSaveClientId}
                        className="rounded-lg bg-[#9B6CFF] px-3.5 py-2 text-xs font-semibold text-[#0B0812] hover:bg-[#8B56FF]"
                      >
                        Save
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* DIVIDER */}
              <div className="my-5 flex items-center gap-3">
                <div className="h-px flex-1 bg-white/[0.08]" />
                <span className="text-[10px] font-semibold uppercase tracking-wider text-[#6F687A]">
                  Or Use Email Account
                </span>
                <div className="h-px flex-1 bg-white/[0.08]" />
              </div>

              {/* Method Tabs */}
              <div className="mb-4 grid grid-cols-3 gap-1 rounded-xl border border-white/[0.08] bg-[#0F0B17] p-1 text-xs">
                <button
                  type="button"
                  onClick={() => switchTab("signin")}
                  className={`rounded-lg py-1.5 font-medium transition ${
                    activeTab === "signin"
                      ? "bg-[#9B6CFF] text-[#0B0812]"
                      : "text-[#9A91AA] hover:text-[#F4F0FF]"
                  }`}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("register")}
                  className={`rounded-lg py-1.5 font-medium transition ${
                    activeTab === "register"
                      ? "bg-[#9B6CFF] text-[#0B0812]"
                      : "text-[#9A91AA] hover:text-[#F4F0FF]"
                  }`}
                >
                  Create Account
                </button>
                <button
                  type="button"
                  onClick={() => switchTab("quick")}
                  className={`rounded-lg py-1.5 font-medium transition ${
                    activeTab === "quick"
                      ? "bg-[#9B6CFF] text-[#0B0812]"
                      : "text-[#9A91AA] hover:text-[#F4F0FF]"
                  }`}
                >
                  Quick Sync
                </button>
              </div>

              {/* Account Form */}
              <form onSubmit={handleFormSubmit} className="space-y-3">
                {(activeTab === "register" || activeTab === "quick") && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#9A91AA]">
                      {activeTab === "register"
                        ? "Your Name"
                        : "Your Name (Optional)"}
                    </label>
                    <input
                      type="text"
                      value={nameInput}
                      onChange={(e) => setNameInput(e.target.value)}
                      placeholder="e.g. Shrey"
                      className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] px-3.5 py-2.5 text-xs text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF]"
                    />
                  </div>
                )}

                <div>
                  <label className="mb-1 block text-xs font-medium text-[#9A91AA]">
                    Gmail / Email Address
                  </label>
                  <div className="relative flex items-center">
                    <Mail size={15} className="absolute left-3 text-[#5E566A]" />
                    <input
                      type="email"
                      required
                      value={emailInput}
                      onChange={(e) => setEmailInput(e.target.value)}
                      placeholder="you@gmail.com"
                      className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] py-2.5 pl-9 pr-3.5 text-xs text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF]"
                    />
                  </div>
                </div>

                {activeTab !== "quick" && (
                  <div>
                    <label className="mb-1 block text-xs font-medium text-[#9A91AA]">
                      Password
                    </label>
                    <div className="relative flex items-center">
                      <Lock size={15} className="absolute left-3 text-[#5E566A]" />
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        minLength={6}
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder={
                          activeTab === "register"
                            ? "Create password (min 6 chars)"
                            : "Enter your password"
                        }
                        className="w-full rounded-xl border border-[#2B213A] bg-[#0F0B17] py-2.5 pr-10 pl-9 text-xs text-[#F4F0FF] outline-none placeholder:text-[#5E566A] focus:border-[#9B6CFF]"
                      />
                      <button
                        type="button"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-3 text-[#6F687A] hover:text-[#F4F0FF]"
                      >
                        {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                      </button>
                    </div>
                  </div>
                )}

                {activeTab === "quick" && (
                  <p className="text-[11px] leading-relaxed text-[#777080]">
                    Quick Sync connects an email-only workspace without a
                    password. Switch to{" "}
                    <span className="text-[#C7A6FF]">Create Account</span> for
                    password security.
                  </p>
                )}

                {errorMsg && (
                  <p className="rounded-lg bg-[#2A1520] p-2.5 text-xs text-[#FF7AB8]">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#9B6CFF] py-2.5 text-xs font-semibold text-[#0B0812] transition hover:bg-[#8B56FF] disabled:opacity-50"
                >
                  {isSubmitting ? (
                    <Loader2 size={15} className="animate-spin" />
                  ) : activeTab === "register" ? (
                    <UserPlus size={15} />
                  ) : (
                    <LogIn size={15} />
                  )}
                  <span>
                    {activeTab === "register"
                      ? "Create Account & Sync"
                      : activeTab === "signin"
                        ? "Sign In & Sync"
                        : "Quick Sync Now"}
                  </span>
                </button>
              </form>

              {/* Quick Demo Option */}
              {showDemoOption && activeTab === "quick" && (
                <div className="mt-3 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setEmailInput("calcite.user@gmail.com")
                      setNameInput("Calcite User")
                    }}
                    className="text-[11px] text-[#777080] hover:text-[#C7A6FF]"
                  >
                    Fill demo account (calcite.user@gmail.com)
                  </button>
                </div>
              )}

              {/* Footer Google Client ID Toggle */}
              <div className="mt-4 border-t border-white/[0.08] pt-3 text-center">
                <button
                  type="button"
                  onClick={() => {
                    setClientIdInput(googleClientId)
                    setShowConfig((prev) => !prev)
                  }}
                  className="inline-flex items-center gap-1 text-[11px] text-[#6F687A] hover:text-[#9A91AA]"
                >
                  <HelpCircle size={11} />
                  <span>
                    {googleClientId
                      ? "Update Google OAuth Client ID"
                      : "Configure Google OAuth Client ID"}
                  </span>
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )
      : null

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setClientIdInput(googleClientId)
          setErrorMsg("")
          setShowLoginModal(true)
        }}
        title="Sign in & sync"
        aria-label="Sign in"
        className={`flex items-center justify-center gap-2.5 rounded-xl transition ${
          iconOnly
            ? "mx-auto h-10 w-10 border border-[#2B213A] bg-[#14101D] hover:border-[#9B6CFF] hover:bg-[#1C1628]"
            : compact
              ? "w-full border border-[#2B213A] bg-[#14101D] px-3 py-2.5 text-xs font-medium text-[#F4F0FF] hover:border-[#9B6CFF] hover:bg-[#1C1628]"
              : "w-full bg-[#9B6CFF] px-4 py-3 text-sm font-semibold text-[#0B0812] hover:bg-[#8B56FF]"
        }`}
      >
        <GoogleLogo className="h-4 w-4 shrink-0" />
        {!iconOnly && <span>Sign in to Calcite</span>}
      </button>

      {loginModal}
    </>
  )
}
