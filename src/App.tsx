import { lazy, Suspense } from "react"
import { HashRouter, Routes, Route } from "react-router-dom"

import { AmbientBackground } from "./components/common/AmbientBackground"
import { CalciteLogo } from "./components/common/CalciteLogo"
import { CommandPalette } from "./components/common/CommandPalette"
import { ErrorBoundary } from "./components/common/ErrorBoundary"
import { GlobalShortcuts } from "./components/common/GlobalShortcuts"
import { NativeMobileHandler } from "./components/common/NativeMobileHandler"
import MobileNav from "./components/layout/MobileNav"
import Sidebar from "./components/layout/Sidebar"
import { TopBar } from "./components/layout/TopBar"
import { AuthProvider } from "./state/AuthContext"
import { CalciteProvider } from "./state/CalciteStore"
import { FocusProvider } from "./state/FocusContext"
import { ThemeProvider } from "./state/ThemeContext"
import { ToastProvider } from "./state/ToastContext"

const Dashboard = lazy(() => import("./pages/Dashboard"))
const Today = lazy(() => import("./pages/Today"))
const Analytics = lazy(() => import("./pages/Analytics"))
const Tasks = lazy(() => import("./pages/Tasks"))
const Notes = lazy(() => import("./pages/Notes"))
const Quotes = lazy(() => import("./pages/Quotes"))
const Expenses = lazy(() => import("./pages/Expenses"))
const Settings = lazy(() => import("./pages/Settings"))

function PageLoader() {
  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="text-center">
        <div className="mx-auto inline-flex animate-pulse">
          <CalciteLogo size={42} />
        </div>
        <p className="mt-3 text-xs font-medium tracking-wide text-[#9A91AA]">
          Loading workspace…
        </p>
      </div>
    </main>
  )
}

function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <ToastProvider>
          <CalciteProvider>
            <AuthProvider>
              <FocusProvider>
                <HashRouter>
                  <NativeMobileHandler />
                  <GlobalShortcuts />
                  <div className="relative flex h-screen overflow-hidden bg-[#07050B] text-[#F4F0FF]">
                    <AmbientBackground />
                    <div className="relative z-10 flex min-w-0 flex-1 overflow-hidden">
                      <Sidebar />
                      <CommandPalette />

                      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
                        <TopBar />
                        <div className="flex flex-1 flex-col overflow-y-auto pb-24 md:pb-0">
                          <Suspense fallback={<PageLoader />}>
                            <Routes>
                              <Route path="/" element={<Dashboard />} />
                              <Route path="/today" element={<Today />} />
                              <Route path="/analytics" element={<Analytics />} />
                              <Route path="/tasks/:folder" element={<Tasks />} />
                              <Route path="/notes" element={<Notes />} />
                              <Route path="/quotes" element={<Quotes />} />
                              <Route path="/expenses" element={<Expenses />} />
                              <Route path="/settings" element={<Settings />} />
                            </Routes>
                          </Suspense>
                        </div>
                      </div>

                      <MobileNav />
                    </div>
                  </div>
                </HashRouter>
              </FocusProvider>
            </AuthProvider>
          </CalciteProvider>
        </ToastProvider>
      </ThemeProvider>
    </ErrorBoundary>
  )
}

export default App
