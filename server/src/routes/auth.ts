import crypto from "crypto"
import { Router, Response } from "express"
import { db, DbUser } from "../db.js"
import {
  authMiddleware,
  AuthenticatedRequest,
  generateToken,
} from "../middleware/auth.js"

const router = Router()
const DEFAULT_GOOGLE_CLIENT_ID =
  "484659110076-3lm1h4b4tdv55928460u0e71q4djhtft.apps.googleusercontent.com"
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || DEFAULT_GOOGLE_CLIENT_ID
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

type GoogleTokenInfo = {
  sub?: string
  email?: string
  email_verified?: string | boolean
  name?: string
  picture?: string
  aud?: string
  error_description?: string
}

const hashPassword = (password: string): string => {
  const salt = crypto.randomBytes(16).toString("hex")
  const derived = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

const verifyPassword = (password: string, storedHash?: string): boolean => {
  if (!storedHash || !storedHash.includes(":")) return false
  const [salt, keyHex] = storedHash.split(":")
  if (!salt || !keyHex) return false
  const keyBuf = Buffer.from(keyHex, "hex")
  const derivedBuf = crypto.scryptSync(password, salt, 64)
  if (keyBuf.length !== derivedBuf.length) return false
  return crypto.timingSafeEqual(keyBuf, derivedBuf)
}

const serializeUser = (user: DbUser) => ({
  id: user.id,
  email: user.email,
  name: user.name,
  picture: user.picture,
  authProvider:
    user.authProvider ??
    (user.googleId.startsWith("demo_")
      ? "demo"
      : user.googleId.startsWith("local_")
        ? "password"
        : "google"),
  hasPassword: Boolean(user.passwordHash),
})

const avatarForName = (name: string) =>
  `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=9B6CFF&color=fff`

router.get("/config", (_req, res): void => {
  res.json({
    googleClientId: GOOGLE_CLIENT_ID,
    methods: {
      google: Boolean(GOOGLE_CLIENT_ID),
      password: true,
      quickSync: true,
    },
  })
})

router.post("/register", (req, res): void => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase()
    const password = String(req.body?.password || "")
    const rawName = String(req.body?.name || "").trim()

    if (!EMAIL_REGEX.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address" })
      return
    }

    if (password.length < 6) {
      res
        .status(400)
        .json({ error: "Password must be at least 6 characters long" })
      return
    }

    if (password.length > 128) {
      res.status(400).json({ error: "Password is too long" })
      return
    }

    const existing = db.getUserByEmail(email)
    if (existing) {
      res.status(409).json({
        error: "An account with this email already exists. Please sign in instead.",
      })
      return
    }

    const name = rawName || email.split("@")[0]
    const user = db.createPasswordUser({
      email,
      name,
      passwordHash: hashPassword(password),
      picture: avatarForName(name),
    })

    const token = generateToken(user)
    const existingWorkspace = db.getUserWorkspace(user.id)

    res.status(201).json({
      token,
      user: serializeUser(user),
      hasCloudData: Boolean(existingWorkspace?.data),
      cloudUpdatedAt: existingWorkspace?.updatedAt,
    })
  } catch (error) {
    console.error("Register error:", error)
    res.status(500).json({ error: "Failed to create account" })
  }
})

router.post("/login", (req, res): void => {
  try {
    const email = String(req.body?.email || "").trim().toLowerCase()
    const password = String(req.body?.password || "")

    if (!EMAIL_REGEX.test(email) || !password) {
      res.status(400).json({ error: "Email and password are required" })
      return
    }

    const user = db.getUserByEmail(email)
    if (!user) {
      res.status(401).json({ error: "Invalid email or password" })
      return
    }

    if (!user.passwordHash) {
      res.status(401).json({
        error:
          user.googleId.startsWith("demo_")
            ? "This account uses Quick Sync. Open the Quick Sync tab to sign in and optionally set a password."
            : "This account uses Google Sign-In. Continue with Google to access it.",
      })
      return
    }

    if (!verifyPassword(password, user.passwordHash)) {
      res.status(401).json({ error: "Invalid email or password" })
      return
    }

    const token = generateToken(user)
    const existingWorkspace = db.getUserWorkspace(user.id)

    res.json({
      token,
      user: serializeUser(user),
      hasCloudData: Boolean(existingWorkspace?.data),
      cloudUpdatedAt: existingWorkspace?.updatedAt,
    })
  } catch (error) {
    console.error("Login error:", error)
    res.status(500).json({ error: "Internal server error during sign in" })
  }
})

router.post(
  "/password",
  authMiddleware,
  (req: AuthenticatedRequest, res: Response): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }

    const currentPassword = String(req.body?.currentPassword || "")
    const newPassword = String(req.body?.newPassword || "")

    if (newPassword.length < 6 || newPassword.length > 128) {
      res
        .status(400)
        .json({ error: "New password must be between 6 and 128 characters" })
      return
    }

    if (req.user.passwordHash && !verifyPassword(currentPassword, req.user.passwordHash)) {
      res.status(401).json({ error: "Current password is incorrect" })
      return
    }

    const updated = db.setUserPassword(req.user.id, hashPassword(newPassword))
    if (!updated) {
      res.status(404).json({ error: "Account not found" })
      return
    }

    res.json({
      success: true,
      user: serializeUser(updated),
    })
  },
)

router.post("/google", async (req, res): Promise<void> => {
  try {
    const { credential, demo, email, name, picture } = req.body

    // Quick Sync / Demo Sign-In (only allowed for passwordless/demo accounts)
    if (demo) {
      const demoEmail = String(email || "calcite.user@gmail.com")
        .trim()
        .toLowerCase()
      const existingByEmail = db.getUserByEmail(demoEmail)
      if (existingByEmail?.passwordHash) {
        res.status(401).json({
          error:
            "This email is password-protected. Please sign in with your password.",
        })
        return
      }

      const demoName = String(name || demoEmail.split("@")[0] || "Calcite User").trim()
      const demoPicture = picture || avatarForName(demoName)

      const user = db.upsertGoogleUser({
        googleId: `demo_${demoEmail}`,
        email: demoEmail,
        name: demoName,
        picture: demoPicture,
        authProvider: "demo",
      })

      const token = generateToken(user)
      const existingWorkspace = db.getUserWorkspace(user.id)

      res.json({
        token,
        user: serializeUser(user),
        hasCloudData: Boolean(existingWorkspace?.data),
        cloudUpdatedAt: existingWorkspace?.updatedAt,
      })
      return
    }

    // Real Google Identity Services Credential (ID Token)
    if (!credential) {
      res.status(400).json({ error: "Missing Google ID token credential" })
      return
    }

    const verifyUrl = `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`
    const response = await fetch(verifyUrl)

    if (!response.ok) {
      const errorText = await response.text()
      res
        .status(401)
        .json({ error: "Failed to verify Google ID token", details: errorText })
      return
    }

    const payload = (await response.json()) as GoogleTokenInfo

    if (!payload.sub || !payload.email) {
      res.status(401).json({ error: "Invalid Google token payload" })
      return
    }

    const isVerifiedEmail =
      payload.email_verified === true || payload.email_verified === "true"
    if (!isVerifiedEmail) {
      res.status(401).json({ error: "Google account email is not verified" })
      return
    }

    if (GOOGLE_CLIENT_ID && payload.aud && payload.aud !== GOOGLE_CLIENT_ID) {
      res.status(401).json({ error: "Google token audience mismatch" })
      return
    }

    const user = db.upsertGoogleUser({
      googleId: payload.sub,
      email: payload.email.toLowerCase(),
      name: payload.name || payload.email.split("@")[0],
      picture: payload.picture,
      authProvider: "google",
    })

    const token = generateToken(user)
    const existingWorkspace = db.getUserWorkspace(user.id)

    res.json({
      token,
      user: serializeUser(user),
      hasCloudData: Boolean(existingWorkspace?.data),
      cloudUpdatedAt: existingWorkspace?.updatedAt,
    })
  } catch (error) {
    console.error("Auth error:", error)
    res.status(500).json({ error: "Internal server error during authentication" })
  }
})

router.get(
  "/me",
  authMiddleware,
  (req: AuthenticatedRequest, res: Response): void => {
    if (!req.user) {
      res.status(401).json({ error: "Unauthorized" })
      return
    }

    const workspace = db.getUserWorkspace(req.user.id)

    res.json({
      user: serializeUser(req.user),
      hasCloudData: Boolean(workspace?.data),
      cloudUpdatedAt: workspace?.updatedAt,
    })
  },
)

export default router
