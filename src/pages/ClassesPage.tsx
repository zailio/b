import { useState, useMemo } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { ALL_CLASSES, ALL_STUDENTS, ALL_TEACHERS } from "@/data";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  Users,
  User,
  CheckCircle2,
  Zap,
} from "lucide-react";
import { format } from "date-fns";
import { toast } from "sonner";
import { cn, isNowWithin } from "@/lib/utils";

export default function ClassesPage() {
  const { user } = useAuth();
  const [view, setView] = useState<
    { type: "list" } | { type: "detail"; classId: string }
  >({ type: "list" });
  const [presentStudents, setPresentStudents] = useState<Set<string>>(
    new Set(),
  );

  // Filter classes where current teacher is assigned
  const myClasses = useMemo(() => {
    if (!user) return [];
    // If admin, show all, otherwise filter by teacher ID
    return ALL_CLASSES.filter(
      (c) => c.teacherIds.includes(user.id) || user.role === "super_admin",
    );
  }, [user]);

  // Mock function to check for live periods in this class for the current teacher
  const getLivePeriodInfo = (classId: string) => {
    const dayName = format(new Date(), "EEEE");
    // In a real app, we would look up the specific class timetable here.
    // Mock: Period 1 is live right now for demo purposes
    if (classId === "c1" && dayName !== "Sunday") {
      return { period: 1, time: "09:00 - 10:00", subject: "Mathematics" };
    }
    return null;
  };

  const sortedClasses = useMemo(() => {
    return [...myClasses].sort((a, b) => {
      const liveA = getLivePeriodInfo(a.id);
      const liveB = getLivePeriodInfo(b.id);
      const isLiveA = liveA && isNowWithin(liveA.time);
      const isLiveB = liveB && isNowWithin(liveB.time);
      if (isLiveA && !isLiveB) return -1;
      if (!isLiveA && isLiveB) return 1;
      return 0;
    });
  }, [myClasses]);

  const toggleAttendance = (studentId: string) => {
    const newSet = new Set(presentStudents);
    if (newSet.has(studentId)) newSet.delete(studentId);
    else newSet.add(studentId);
    setPresentStudents(newSet);
  };

  if (view.type === "list") {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1 className="text-2xl font-bold text-foreground">My Classes</h1>
          <p className="text-muted-foreground">
            Manage attendance for your assigned sessions
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {sortedClasses.map((cls) => {
            const live = getLivePeriodInfo(cls.id);
            const isLive = live && isNowWithin(live.time);
            return (
              <div
                key={cls.id}
                onClick={() => setView({ type: "detail", classId: cls.id })}
                className={cn(
                  "stat-card cursor-pointer hover:border-primary/30 transition-all group relative overflow-hidden",
                  isLive &&
                    "border-primary ring-1 ring-primary/20 shadow-lg shadow-primary/5",
                )}
              >
                {isLive && (
                  <div className="absolute top-0 right-0 p-2">
                    <Badge className="bg-primary text-primary-foreground animate-pulse border-none text-[8px] uppercase">
                      Live Now
                    </Badge>
                  </div>
                )}
                <div className="flex items-center gap-3 mb-4">
                  <div
                    className={cn(
                      "rounded-lg p-2.5",
                      isLive
                        ? "bg-primary text-primary-foreground"
                        : "bg-primary/10 text-primary",
                    )}
                  >
                    <BookOpen className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground">
                      {cls.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                      {cls.department}
                    </p>
                  </div>
                </div>

                {isLive ? (
                  <div className="mb-4 rounded-xl bg-primary/5 p-3 border border-primary/10">
                    <p className="text-[10px] font-bold text-primary uppercase mb-1 flex items-center gap-1">
                      <Zap className="h-3 w-3" /> Current Period
                    </p>
                    <p className="text-sm font-semibold">{live.subject}</p>
                    <p className="text-xs text-muted-foreground">{live.time}</p>
                  </div>
                ) : (
                  <div className="mb-4 h-[62px] flex items-center justify-center border border-dashed rounded-xl opacity-40">
                    <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-widest">
                      No Active Session
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground pt-3 border-t">
                  <span className="flex items-center gap-1.5 font-medium">
                    <Users className="h-3 w-3" /> {cls.studentIds.length}{" "}
                    Students
                  </span>
                  <ChevronRight className="h-4 w-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // --- Class Detail View ---
  const activeClass = ALL_CLASSES.find((c) => c.id === view.classId)!;
  const classStudents = ALL_STUDENTS.filter((s) =>
    activeClass.studentIds.includes(s.id),
  );
  const classTeachers = ALL_TEACHERS.filter((t) =>
    activeClass.teacherIds.includes(t.id),
  );
  const live = getLivePeriodInfo(activeClass.id);

  return (
    <div className="page-container">
      <div className="page-header">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setView({ type: "list" })}
          className="gap-2 mb-2"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Dashboard
        </Button>
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">{activeClass.name}</h1>
            <p className="text-muted-foreground">
              Class Dashboard • {activeClass.department}
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Left: Attendance Marking */}
        <div className="md:col-span-2 space-y-6">
          <div className="stat-card">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="space-y-0.5">
                <h2 className="text-lg font-semibold flex items-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-success" /> Mark
                  Attendance
                </h2>
                <p className="text-[10px] text-muted-foreground flex items-center gap-1 ml-7">
                  <User className="h-2.5 w-2.5" /> Recording as:{" "}
                  <span className="font-bold text-foreground">
                    {user?.name}
                  </span>
                </p>
              </div>
              <div className="text-right">
                <p className="text-[10px] text-muted-foreground uppercase font-black tracking-widest">
                  {format(new Date(), "EEEE, MMM d")}
                </p>
                <p className="text-sm font-bold text-primary">
                  {live
                    ? `Period ${live.period} (${live.time})`
                    : "Manual Entry"}
                </p>
              </div>
            </div>

            <div className="space-y-2 mb-6">
              {classStudents.map((student) => (
                <div
                  key={student.id}
                  onClick={() => toggleAttendance(student.id)}
                  className={cn(
                    "flex items-center justify-between p-3 rounded-xl border transition-all cursor-pointer",
                    presentStudents.has(student.id)
                      ? "bg-success/5 border-success/30 ring-1 ring-success/10"
                      : "bg-muted/5 border-border hover:bg-muted/10",
                  )}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={cn(
                        "h-9 w-9 rounded-full flex items-center justify-center text-xs font-bold transition-colors",
                        presentStudents.has(student.id)
                          ? "bg-success text-white"
                          : "bg-muted text-muted-foreground",
                      )}
                    >
                      {student.name.charAt(0)}
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{student.name}</p>
                      <p className="text-[10px] text-muted-foreground">
                        {student.rollNo}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={
                      presentStudents.has(student.id) ? "default" : "outline"
                    }
                    className={cn(
                      "text-[10px] px-3",
                      presentStudents.has(student.id)
                        ? "bg-success text-white border-none"
                        : "text-muted-foreground",
                    )}
                  >
                    {presentStudents.has(student.id) ? "Present" : "Absent"}
                  </Badge>
                </div>
              ))}
            </div>

            <Button
              className="w-full h-12 text-md font-bold"
              onClick={() => {
                toast.success(
                  `Attendance for ${presentStudents.size} students submitted`,
                );
                setView({ type: "list" });
              }}
            >
              Confirm Attendance
            </Button>
          </div>
        </div>

        {/* Right: Faculty & Insights */}
        <div className="space-y-6">
          <div className="stat-card">
            <h2 className="text-sm font-bold uppercase tracking-widest text-muted-foreground mb-4 flex items-center gap-2">
              <Users className="h-4 w-4" /> Class Faculty
            </h2>
            <div className="space-y-4">
              {classTeachers.map((t) => (
                <div key={t.id} className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center text-primary text-xs font-bold">
                    {t.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      {t.name}
                    </p>
                    <p className="text-[10px] text-muted-foreground uppercase">
                      {t.department}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="stat-card bg-primary text-primary-foreground border-none shadow-xl shadow-primary/20">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="h-5 w-5" />
              <h3 className="font-bold">Weekly Insight</h3>
            </div>
            <p className="text-xs opacity-80 mb-6">
              Class overall attendance is up 4% compared to last week.
            </p>
            <div className="space-y-4">
              <div className="space-y-1.5">
                <div className="flex justify-between text-[10px] font-black uppercase">
                  <span>Target Goal</span>
                  <span>85% / 75%</span>
                </div>
                <Progress value={85} className="h-2 bg-white/20" />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
