import { useAuth } from "@/contexts/AuthContext";
import {
  ALL_CLASSES,
  ALL_STUDENTS,
  ALL_TEACHERS,
  DEPARTMENTS,
} from "@/data";

import {
  Users,
  BookOpen,
  Calendar,
  TrendingUp,
  Clock,
  ArrowRight,
  GraduationCap,
  Building2,
  CheckCircle2,
  UserCircle,
  LayoutGrid,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

// ─────────────────────────────────────────────
// Shared Components
// ─────────────────────────────────────────────

function HeroCard({ name, subtitle, actions }) {
  return (
    <div className="relative mb-8 overflow-hidden rounded-3xl bg-primary p-6 sm:p-8 text-white shadow-xl">
      <div className="absolute right-0 top-0 -mr-16 -mt-16 h-64 w-64 rounded-full bg-white/10 blur-3xl" />

      <div className="relative z-10">
        <h1 className="text-2xl sm:text-3xl font-black mb-3">
          Welcome back, {name}!
        </h1>

        <p className="text-sm sm:text-base text-white/80 mb-6 max-w-xl leading-relaxed">
          {subtitle}
        </p>

        <div className="flex flex-wrap gap-3">
          {actions}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, value, label, color, bg }) {
  return (
    <div className="stat-card rounded-3xl p-5 flex flex-col items-center justify-center text-center min-h-[140px]">
      <div
        className={cn(
          "h-14 w-14 rounded-2xl flex items-center justify-center mb-4",
          bg,
        )}
      >
        <Icon className={cn("h-7 w-7", color)} />
      </div>

      <p className="text-3xl sm:text-4xl font-black text-foreground leading-none">
        {value}
      </p>

      <p className="mt-3 text-xs sm:text-sm uppercase tracking-wide font-bold text-muted-foreground leading-tight">
        {label}
      </p>
    </div>
  );
}

function QuickLinks({ links }) {
  const navigate = useNavigate();

  return (
    <div className="stat-card p-6 rounded-3xl bg-card">
      <h3 className="font-bold mb-5 flex items-center gap-2 text-base">
        <LayoutGrid className="h-4 w-4 text-primary" />
        Quick Links
      </h3>

      <div className="grid gap-2">
        {links.map(({ label, icon: Icon, path }) => (
          <Button
            key={path}
            variant="ghost"
            className="justify-start gap-3 h-12 rounded-2xl group"
            onClick={() => navigate(path)}
          >
            <Icon className="h-4 w-4 text-muted-foreground" />

            <span className="font-medium">
              {label}
            </span>

            <ArrowRight className="h-3 w-3 ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
          </Button>
        ))}
      </div>
    </div>
  );
}

function Footer() {
  return (
    <div className="mt-12 pt-6 border-t text-center">
      <p className="text-[10px] text-muted-foreground uppercase tracking-[0.2em]">
        AttendPro • Student Information System v1.2.0
      </p>
    </div>
  );
}

// ─────────────────────────────────────────────
// Super Admin Home
// ─────────────────────────────────────────────

function SuperAdminHome({ user }) {
  const navigate = useNavigate();

  const totalTeachers = ALL_TEACHERS.length;
  const totalStudents = ALL_STUDENTS.length;

  return (
    <div className="page-container">
      <HeroCard
        name={user.name}
        subtitle="Oversee all departments, faculty, and student activity across the institution."
        actions={
          <Button
            variant="secondary"
            onClick={() => navigate("/departments")}
            className="gap-2 rounded-2xl"
          >
            <Building2 className="h-4 w-4" />
            Departments
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        <StatCard
          icon={Building2}
          value={DEPARTMENTS.length}
          label="Total Departments"
          color="text-blue-500"
          bg="bg-blue-50"
        />

        <StatCard
          icon={Users}
          value={totalTeachers}
          label="Total Teachers"
          color="text-purple-500"
          bg="bg-purple-50"
        />

        <StatCard
          icon={GraduationCap}
          value={totalStudents}
          label="Total Students"
          color="text-orange-500"
          bg="bg-orange-50"
        />
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="stat-card rounded-3xl p-8 flex flex-col items-center justify-center text-center border-dashed min-h-[220px]">
            <TrendingUp className="h-8 w-8 text-muted-foreground mb-3" />

            <p className="text-sm font-medium text-foreground">
              Global Analytics
            </p>

            <p className="text-xs text-muted-foreground">
              Institution-wide reports and metrics will appear here.
            </p>
          </div>
        </div>

        <QuickLinks
          links={[
            {
              label: "Departments",
              icon: Building2,
              path: "/departments",
            },
            {
              label: "User Management",
              icon: Users,
              path: "/users",
            },
            {
              label: "My Profile",
              icon: UserCircle,
              path: "/profile",
            },
          ]}
        />
      </div>

      <Footer />
    </div>
  );
}

// ─────────────────────────────────────────────
// HOD Home
// ─────────────────────────────────────────────

function HodHome({ user }) {
  const navigate = useNavigate();

  const dept = DEPARTMENTS.find(
    (d) => d.name === user.department,
  );

  const deptClasses = dept
    ? ALL_CLASSES.filter(
        (c) => c.department === dept.name,
      )
    : [];

  const deptTeachers = dept
    ? ALL_TEACHERS.filter(
        (t) => t.department === dept.name,
      )
    : [];

  const deptStudents = ALL_STUDENTS.filter((s) =>
    deptClasses.some((c) => c.name === s.class),
  );

  const stats = [
    {
      icon: BookOpen,
      value: deptClasses.length,
      label: "Total Classes",
      color: "text-blue-500",
      bg: "bg-blue-50",
    },

    {
      icon: Users,
      value: deptTeachers.length,
      label: "Total Teachers",
      color: "text-purple-500",
      bg: "bg-purple-50",
    },

    {
      icon: GraduationCap,
      value: deptStudents.length,
      label: "Total Students",
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="page-container">
      <HeroCard
        name={user.name}
        subtitle="Monitor your department's classes, faculty, and student attendance."
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => navigate("/timetable")}
              className="gap-2 rounded-2xl"
            >
              <Calendar className="h-4 w-4" />
              View Schedule
            </Button>

            <Button
              variant="outline"
              onClick={() => navigate("/classes")}
              className="bg-white/10 border-white/20 hover:bg-white/20 text-white gap-2 rounded-2xl"
            >
              <CheckCircle2 className="h-4 w-4" />
              Mark Attendance
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((s, i) => (
          <StatCard key={i} {...s} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="stat-card rounded-3xl p-8 flex flex-col items-center justify-center text-center border-dashed min-h-[220px]">
            <Clock className="h-8 w-8 text-muted-foreground mb-3" />

            <p className="text-sm font-medium text-foreground">
              Recent Activity
            </p>

            <p className="text-xs text-muted-foreground">
              Department-wide alerts and attendance logs will appear here.
            </p>
          </div>
        </div>

        <QuickLinks
          links={[
            {
              label: "Departments",
              icon: Building2,
              path: "/departments",
            },
            {
              label: "My Classes",
              icon: BookOpen,
              path: "/classes",
            },
            {
              label: "My Profile",
              icon: UserCircle,
              path: "/profile",
            },
          ]}
        />
      </div>

      <Footer />
    </div>
  );
}

// ─────────────────────────────────────────────
// Student Home
// ─────────────────────────────────────────────

function StudentHome({ user }) {
  const navigate = useNavigate();

  const student = ALL_STUDENTS.find(
    (s) => s.email === user.email,
  );

  const attendance = student?.attendance || 0;

  const stats = [
    {
      icon: TrendingUp,
      value: `${attendance}%`,
      label: "Overall Attendance",
      color: "text-blue-500",
      bg: "bg-blue-50",
    },

    {
      icon: CheckCircle2,
      value: "42",
      label: "Classes Attended",
      color: "text-green-500",
      bg: "bg-green-50",
    },

    {
      icon: Calendar,
      value: "3",
      label: "Today's Classes",
      color: "text-orange-500",
      bg: "bg-orange-50",
    },
  ];

  return (
    <div className="page-container">
      <HeroCard
        name={user.name}
        subtitle="You're doing great! Keep up your attendance to stay in good standing."
        actions={
          <Button
            variant="secondary"
            onClick={() => navigate("/timetable")}
            className="gap-2 rounded-2xl"
          >
            <Calendar className="h-4 w-4" />
            Class Timetable
          </Button>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
        {stats.map((s, i) => (
          <StatCard key={i} {...s} />
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <div className="rounded-3xl overflow-hidden p-6 sm:p-8 bg-primary text-white border-none shadow-xl shadow-primary/20">
            <h3 className="text-2xl font-black mb-2 text-white">
              Attendance Goal
            </h3>

            <p className="text-sm sm:text-base font-medium mb-6 text-white/90 leading-relaxed">
              {attendance >= 85
                ? "Great work! You are currently meeting the 85% attendance requirement."
                : `You are currently at ${attendance}%. Attending your next few classes regularly will help you reach the 85% goal.`}
            </p>

            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-sm font-black uppercase tracking-tight text-white">
                <span className="flex items-center gap-2">
                  <TrendingUp className="h-4 w-4" />
                  Current: {attendance}%
                </span>

                <span>
                  Goal: 85%
                </span>
              </div>

              <Progress
                value={attendance}
                className="h-3 bg-white/20 [&>div]:bg-white"
              />
            </div>
          </div>
        </div>

        <QuickLinks
          links={[
            {
              label: "My Profile",
              icon: UserCircle,
              path: "/profile",
            },

            {
              label: "Attendance",
              icon: CheckCircle2,
              path: "/attendance",
            },

            {
              label: "Timetable",
              icon: Calendar,
              path: "/timetable",
            },
          ]}
        />
      </div>

      <Footer />
    </div>
  );
}

// ─────────────────────────────────────────────
// Main Export
// ─────────────────────────────────────────────

export default function HomePage() {
  const { user } = useAuth();

  if (!user) return null;

  switch (user.role) {
    case "super_admin":
      return <SuperAdminHome user={user} />;

    case "hod":
      return <HodHome user={user} />;

    default:
      return <StudentHome user={user} />;
  }
}