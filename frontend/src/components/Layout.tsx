import { Activity, ClipboardList, History } from 'lucide-react'
import { NavLink, Outlet } from 'react-router-dom'

export default function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#dce5df] bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <NavLink to="/" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#145b50] text-white">
              <Activity size={25} strokeWidth={2} />
            </div>

            <div>
              <span className="block text-xl font-bold tracking-tight text-[#173c34]">
                HealthTrack AI
              </span>
              <span className="block text-xs text-[#71847b]">
                Intelligent symptom assessment
              </span>
            </div>
          </NavLink>

          <nav
            aria-label="Main navigation"
            className="flex items-center gap-2"
          >
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#e6f2ed] text-[#145b50]'
                    : 'text-[#64748b] hover:bg-[#f5f7f5]'
                }`
              }
            >
              <ClipboardList size={17} />
              Symptom checker
            </NavLink>

            <NavLink
              to="/saved"
              className={({ isActive }) =>
                `flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-[#e6f2ed] text-[#145b50]'
                    : 'text-[#64748b] hover:bg-[#f5f7f5]'
                }`
              }
            >
              <History size={17} />
              Saved results
            </NavLink>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-5 py-10 sm:px-8">
        <Outlet />
      </main>

      <footer className="border-t border-[#dce5df]">
        <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-5 text-xs text-[#71847b] sm:px-8">
          <span>HealthTrack AI</span>
          <span>Educational prototype · Not a medical diagnosis</span>
        </div>
      </footer>
    </div>
  )
}
