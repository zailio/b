// App navigation: the top Navbar (desktop links, theme toggle, user) and the
// mobile BottomNav. Each shows a different set of links per role.
import { useEffect, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useTheme } from "next-themes";
import {
  GraduationCap,
  Sun,
  Moon,
  Monitor,
  LayoutDashboard,
  ClipboardList,
  Calendar,
  User,
  Building2,
  Users,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/contexts/AuthContext";

const isStaff = (role?: string) =>
  role === "hod" || role === "class_head" || role === "teacher";

// Top bar links (desktop only).
const getNavItems = (role?: string) => {
  if (role === "super_admin") {
    return [
      { label: "Home", to: "/", end: true },
      { label: "Departments", to: "/departments" },
      { label: "Users", to: "/users" },
    ];
  }
  if (isStaff(role)) {
    return [
      { label: "Home", to: "/", end: true },
      { label: "Departments", to: "/departments" },
      { label: "Timetable", to: "/timetable" },
      { label: "Classes", to: "/classes" },
    ];
  }
  if (role === "student") {
    return [
      { label: "Home", to: "/", end: true },
      { label: "Timetable", to: "/timetable" },
    ];
  }
  return [{ label: "Home", to: "/", end: true }];
};

// Bottom bar links (mobile only).
const getBottomNavItems = (role?: string) => {
  if (role === "super_admin") {
    return [
      { label: "Home", icon: LayoutDashboard, to: "/" },
      { label: "Departments", icon: Building2, to: "/departments" },
      { label: "Users", icon: Users, to: "/users" },
      { label: "Profile", icon: User, to: "/profile" },
    ];
  }
  if (isStaff(role)) {
    return [
      { label: "Home", icon: LayoutDashboard, to: "/" },
      { label: "Departments", icon: Building2, to: "/departments" },
      { label: "Timetable", icon: Calendar, to: "/timetable" },
      { label: "Profile", icon: User, to: "/profile" },
    ];
  }
  if (role === "student") {
    return [
      { label: "Home", icon: LayoutDashboard, to: "/" },
      { label: "Attendance", icon: ClipboardList, to: "/attendance" },
      { label: "Timetable", icon: Calendar, to: "/timetable" },
      { label: "Profile", icon: User, to: "/profile" },
    ];
  }
  return [
    { label: "Home", icon: LayoutDashboard, to: "/" },
    { label: "Profile", icon: User, to: "/profile" },
  ];
};

// Theme toggle cycles: system → light → dark → system.
const nextTheme = (current: string | undefined) => {
  if (current === "system") return "light";
  if (current === "light") return "dark";
  return "system";
};

export function Navbar() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const navItems = getNavItems(user?.role);

  const ThemeIcon =
    !mounted
      ? Monitor
      : theme === "light"
        ? Sun
        : theme === "dark"
          ? Moon
          : Monitor;

  return (
    <nav className="border-b bg-card/95 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="flex items-center justify-between px-4 sm:px-6 h-14">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2 font-bold text-xl text-primary shrink-0"
        >
          <GraduationCap className="h-6 w-6" />
          <span>AttendPro</span>
        </Link>
        <div className="hidden md:flex items-center gap-1 ml-8">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  "px-3 py-1.5 rounded-lg text-sm font-medium transition-all duration-150",
                  isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted",
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* Right Side: Theme Toggle + User */}
        <div className="flex items-center gap-2 ml-auto">
          {/* Theme Toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="h-9 w-9 rounded-xl text-muted-foreground hover:text-foreground"
            onClick={() => setTheme(nextTheme(theme))}
            title={`Current theme: ${theme ?? "system"}. Click to cycle.`}
          >
            <ThemeIcon className="h-4 w-4" />
          </Button>

          {/* User Avatar + Name */}
          <div
            className="flex items-center gap-3 cursor-pointer hover:opacity-80 transition-opacity pl-1"
            onClick={() => navigate("/profile")}
          >
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium leading-none text-foreground">
                {user?.name || "User"}
              </p>
              <p className="text-xs text-muted-foreground capitalize">
                {user?.role?.replace("_", " ")}
              </p>
            </div>
            <div className="h-9 w-9 rounded-full bg-muted overflow-hidden border-2 border-border ring-2 ring-primary/10 shrink-0">
              <img
                src="https://github.com/Loki-Xer.png"
                alt={user?.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}

export function BottomNav() {
  const { user } = useAuth();
  const navItems = getBottomNavItems(user?.role);

  return (
    <nav className="fixed inset-x-0 bottom-3 z-50 flex justify-center px-3 md:hidden">
      <div className="w-full max-w-md">
        <div className="flex items-center justify-between rounded-2xl border border-border/40 bg-card/95 p-2 shadow-2xl backdrop-blur-md">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex flex-1 flex-col items-center justify-center gap-1 rounded-xl py-2 text-[10px] font-semibold transition-all duration-200",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <item.icon
                    className={cn(
                      "h-5 w-5 transition-all duration-200",
                      isActive && "scale-110",
                    )}
                    strokeWidth={isActive ? 2.5 : 1.8}
                  />

                  <span className="leading-none tracking-wide">
                    {item.label}
                  </span>
                </>
              )}
            </NavLink>
          ))}
        </div>
      </div>
    </nav>
  );
}
