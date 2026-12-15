import { useState } from "react";
import { Link, useLocation } from "react-router";
import { UserButton, useUser } from "@clerk/react";
import {
  BarChart3Icon,
  BellIcon,
  CpuIcon,
  LayoutDashboardIcon,
  MenuIcon,
  SettingsIcon,
  UserIcon,
  XIcon,
} from "lucide-react";
import BrandMark from "../ui/BrandMark";
import { Button } from "../ui/Button";
import { useMyInvitations } from "../../hooks/useSessions";

const PRIMARY_NAV = [
  { label: "Practice", to: "/problems", match: ["/problems", "/practice"] },
  { label: "Sessions", to: "/sessions", match: ["/sessions", "/session"] },
  { label: "AI Resume", to: "/ai-interview", match: ["/ai-interview"] },
  { label: "Demo", to: "/demo", match: ["/demo"] },
];

export default function AppNavbar() {
  const { isSignedIn } = useUser();
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const { data: invData } = useMyInvitations(Boolean(isSignedIn));
  const pendingCount = (invData?.invitations || []).filter(
    (inv) => inv.status === "pending"
  ).length;

  const isNavActive = (prefixes) =>
    prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));

  const goToHero = (event) => {
    setMobileOpen(false);
    const hero = document.getElementById("hero");
    if (hero) {
      event.preventDefault();
      hero.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <header className="sticky top-0 z-40 h-16 bg-[#11110F]/95 backdrop-blur-sm border-b border-[#302F29]">
      <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to={isSignedIn ? "/dashboard" : "/"}
          className="flex items-center gap-2.5 shrink-0 group"
          onClick={() => setMobileOpen(false)}
        >
          <BrandMark size={30} />
          <div className="flex flex-col leading-none">
            <span className="text-[15px] font-semibold tracking-tight text-[#EAE9E3] group-hover:text-white transition-colors">
              NexInterview
            </span>
            <span className="text-[10px] text-[#77766F] tracking-wide mt-0.5 hidden sm:block">
              Interview Preparation
            </span>
          </div>
        </Link>

        {/* Primary Nav (Desktop) */}
        <nav className="hidden md:flex items-center gap-1" aria-label="Primary">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item.match);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={item.to === "/#hero" ? goToHero : undefined}
                className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors inline-flex items-center gap-1.5 ${active
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18]"
                  }`}
              >
                {item.label}
                {item.to === "/sessions" && pendingCount > 0 && (
                  <span className="px-1.5 py-0.2 rounded-full text-[10px] font-mono font-semibold bg-[#9A87E8] text-[#11110F]">
                    {pendingCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Secondary & Account Actions */}
        <div className="flex items-center gap-2.5">
          {isSignedIn ? (
            <>
              {pendingCount > 0 && (
                <Link
                  to="/sessions?tab=invitations"
                  title={`${pendingCount} pending interview invitation(s)`}
                  className="relative p-2 rounded-lg bg-[#1B1B18] border border-[#302F29] text-[#C49A65] hover:border-[#C49A65]/50 transition-colors"
                >
                  <BellIcon className="w-4 h-4" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#9A87E8] text-[#11110F] text-[10px] font-bold flex items-center justify-center">
                    {pendingCount}
                  </span>
                </Link>
              )}

              <Link
                to="/dashboard"
                className={`hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${pathname === "/dashboard"
                    ? "bg-[#9A87E8]/15 text-[#9A87E8] border-[#9A87E8]/35"
                    : "bg-[#1B1B18] text-[#A09E95] hover:text-[#EAE9E3] border-[#302F29]"
                  }`}
              >
                <LayoutDashboardIcon className="w-3.5 h-3.5" />
                Dashboard
              </Link>

              <div className="h-5 w-px bg-[#302F29] hidden sm:block" />

              <UserButton
                afterSignOutUrl="/"
                appearance={{
                  variables: {
                    colorBackground: "#1B1B18",
                    colorText: "#EAE9E3",
                    colorTextSecondary: "#A09E95",
                    colorPrimary: "#9A87E8",
                    colorNeutral: "#EAE9E3",
                  },
                  elements: {
                    avatarBox: "w-8 h-8 rounded-lg border border-[#302F29]",
                    userButtonPopoverCard:
                      "bg-[#1B1B18] border border-[#302F29] shadow-xl",
                    userButtonPopoverActionButton:
                      "text-[#EAE9E3] hover:bg-[#22221E]",
                  },
                }}
              >
                <UserButton.MenuItems>
                  <UserButton.Link
                    label="Profile"
                    labelIcon={<UserIcon className="w-4 h-4" />}
                    href="/profile"
                  />
                  <UserButton.Link
                    label="Settings"
                    labelIcon={<SettingsIcon className="w-4 h-4" />}
                    href="/settings"
                  />
                  <UserButton.Link
                    label="AI Resume Interview"
                    labelIcon={<CpuIcon className="w-4 h-4" />}
                    href="/ai-interview"
                  />
                  <UserButton.Link
                    label="Progress & History"
                    labelIcon={<BarChart3Icon className="w-4 h-4" />}
                    href="/progress"
                  />
                </UserButton.MenuItems>
              </UserButton>
            </>
          ) : (
            <div className="hidden sm:flex items-center gap-2">
              <Link to="/docs">
                <Button variant="ghost" size="sm">
                  Docs
                </Button>
              </Link>
              <Link to="/sign-in">
                <Button variant="ghost" size="sm">
                  Sign in
                </Button>
              </Link>
              <Link to="/sign-up">
                <Button variant="primary" size="sm">
                  Start Practicing
                </Button>
              </Link>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            className="md:hidden p-2 rounded-lg text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18] border border-transparent hover:border-[#302F29] cursor-pointer"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <XIcon className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#151512] border-b border-[#302F29] px-4 py-4 space-y-1.5">
          {PRIMARY_NAV.map((item) => {
            const active = isNavActive(item.match);
            return (
              <Link
                key={item.to}
                to={item.to}
                onClick={item.to === "/#hero" ? goToHero : () => setMobileOpen(false)}
                className={`block px-3 py-2 rounded-lg text-sm font-medium ${active
                    ? "bg-[#22221E] text-[#EAE9E3] border border-[#302F29]"
                    : "text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18]"
                  }`}
              >
                {item.label}
                {item.to === "/sessions" && pendingCount > 0 ? ` (${pendingCount})` : ""}
              </Link>
            );
          })}

          {isSignedIn ? (
            <>
              <div className="h-px bg-[#302F29] my-2" />
              <Link
                to="/dashboard"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18]"
              >
                Dashboard
              </Link>
              <Link
                to="/progress"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18]"
              >
                Progress & History
              </Link>
              <Link
                to="/settings"
                onClick={() => setMobileOpen(false)}
                className="block px-3 py-2 rounded-lg text-sm font-medium text-[#A09E95] hover:text-[#EAE9E3] hover:bg-[#1B1B18]"
              >
                Profile & Settings
              </Link>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/docs" onClick={() => setMobileOpen(false)}>
                <Button variant="ghost" size="md" className="w-full">
                  Documentation
                </Button>
              </Link>
              <Link to="/sign-in" onClick={() => setMobileOpen(false)}>
                <Button variant="secondary" size="md" className="w-full">
                  Sign in
                </Button>
              </Link>
              <Link to="/sign-up" onClick={() => setMobileOpen(false)}>
                <Button variant="primary" size="md" className="w-full">
                  Start Practicing
                </Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
