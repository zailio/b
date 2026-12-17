import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { format, addDays, subDays } from "date-fns";
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  MapPin,
  User,
  BookOpen,
  Zap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn, isNowWithin } from "@/lib/utils";

interface ScheduleSlot {
  period: number;
  subject: string;
  time: string;
  isBreak?: boolean;
  topic?: string;
  room?: string;
  teacher?: string;
  class?: string;
}

export default function TimetablePage() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());

  const dayName = format(selectedDate, "EEEE");
  const dateKey = format(selectedDate, "yyyy-MM-dd");
  const isToday = dateKey === format(new Date(), "yyyy-MM-dd");

  // Mock data for the daily view - in production this would fetch from a global state or API
  const getDailySchedule = (): ScheduleSlot[] => {
    if (!user) return [];

    if (user.role === "student") {
      return [
        {
          period: 1,
          subject: "Mathematics",
          teacher: "Dr. Arun Sharma",
          room: "Room 101",
          time: "09:00 - 10:00",
          topic: "Partial Derivatives & Integrals",
        },
        {
          period: 2,
          subject: "Digital Logic",
          teacher: "Prof. Rajesh Kumar",
          room: "Lab 2",
          time: "10:00 - 11:00",
          topic: "Flip-Flops and Latches",
        },
        {
          period: 3,
          subject: "Data Structures",
          teacher: "Ms. Sneha Gupta",
          room: "CS Hall",
          time: "11:15 - 12:15",
          topic: "Binary Search Trees",
        },
        {
          period: 4,
          subject: "Lunch Break",
          isBreak: true,
          time: "12:15 - 01:15",
        },
        {
          period: 5,
          subject: "English Comm.",
          teacher: "Dr. Meera Patel",
          room: "Room 204",
          time: "01:15 - 02:15",
          topic: "Professional Email Etiquette",
        },
      ];
    }

    // For Teachers/HODs
    return [
      {
        period: 1,
        subject: "Cloud Computing",
        class: "BCA 3rd Year",
        room: "Lab 5",
        time: "09:00 - 10:00",
        topic: "AWS Lambda Functions",
      },
      {
        period: 2,
        subject: "Networking",
        class: "BCA 2nd Year",
        room: "Room 104",
        time: "10:00 - 11:00",
        topic: "TCP/IP Three-way Handshake",
      },
      { period: 4, subject: "Break", isBreak: true, time: "12:00 - 01:00" },
      {
        period: 5,
        subject: "AI Ethics",
        class: "M.Sc CS",
        room: "Seminar Hall",
        time: "01:15 - 02:15",
        topic: "Bias in Machine Learning",
      },
    ];
  };

  const isCurrentSlot = (timeRange: string) => isToday && isNowWithin(timeRange);

  const schedule = getDailySchedule();
  const currentActiveSlot = schedule.find((s) => isCurrentSlot(s.time));

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="text-2xl font-bold text-foreground">My Schedule</h1>
        <p className="text-muted-foreground">Personalized daily timetable</p>
      </div>

      {isToday && currentActiveSlot && !currentActiveSlot.isBreak && (
        <div className="mb-8 animate-in fade-in slide-in-from-top-4 duration-500">
          <div className="relative overflow-hidden rounded-3xl bg-primary p-6 text-primary-foreground shadow-xl shadow-primary/20">
            <div className="absolute right-0 top-0 -mr-8 -mt-8 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
            <div className="relative flex items-center gap-2 mb-4">
              <span className="flex h-2 w-2 rounded-full bg-white animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
                Live Now
              </span>
            </div>
            <div className="flex justify-between items-start gap-4">
              <div>
                <h2 className="text-2xl font-bold mb-1">
                  {currentActiveSlot.subject}
                </h2>
                <p className="text-sm opacity-90 flex items-center gap-1.5 mb-4">
                  <MapPin className="h-3.5 w-3.5" /> {currentActiveSlot.room} •
                  Period {currentActiveSlot.period}
                </p>

                <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-md border border-white/10">
                  <p className="text-[10px] font-semibold uppercase opacity-60 mb-1">
                    Current Topic
                  </p>
                  <p className="text-sm font-medium">
                    {currentActiveSlot.topic || "Regular Session"}
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="h-12 w-12 rounded-2xl bg-white/20 flex items-center justify-center mb-2">
                  <Zap className="h-6 w-6" />
                </div>
                <p className="text-xs font-bold">{currentActiveSlot.time}</p>
                <p className="text-[10px] opacity-70">
                  {user?.role === "student"
                    ? currentActiveSlot.teacher
                    : currentActiveSlot.class}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="mb-6 flex items-center justify-between rounded-2xl bg-card p-2 shadow-sm border border-border">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedDate((prev) => subDays(prev, 1))}
          className="rounded-xl h-10 w-10"
        >
          <ChevronLeft className="h-5 w-5" />
        </Button>

        <div className="text-center">
          <p className="text-sm font-bold text-primary">{dayName}</p>
          <p className="text-[10px] text-muted-foreground uppercase tracking-wider">
            {format(selectedDate, "MMM do, yyyy")}
          </p>
        </div>

        <Button
          variant="ghost"
          size="icon"
          onClick={() => setSelectedDate((prev) => addDays(prev, 1))}
          className="rounded-xl h-10 w-10"
        >
          <ChevronRight className="h-5 w-5" />
        </Button>
      </div>

      <div className="space-y-4">
        <h3 className="text-xs font-bold uppercase tracking-widest text-muted-foreground px-2">
          Full Day Schedule
        </h3>
        {schedule.length > 0 ? (
          schedule.map((slot, i) => {
            const isLive = isCurrentSlot(slot.time);
            return (
              <div
                key={i}
                className={cn(
                  "relative group rounded-2xl border bg-card p-4 transition-all hover:shadow-md",
                  isLive
                    ? "border-primary ring-1 ring-primary/20 shadow-lg shadow-primary/5"
                    : slot.isBreak
                      ? "border-dashed border-muted-foreground/20 bg-muted/5 opacity-70"
                      : "border-border shadow-sm",
                )}
              >
                <div className="flex items-start gap-4">
                  <div
                    className={cn(
                      "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-xs font-bold",
                      isLive
                        ? "bg-primary text-primary-foreground"
                        : slot.isBreak
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary",
                    )}
                  >
                    {slot.isBreak ? "—" : `P${slot.period}`}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <div className="flex items-center gap-2 overflow-hidden">
                        <h3 className="font-bold text-sm truncate">
                          {slot.subject}
                        </h3>
                        {isLive && (
                          <Badge className="h-4 px-1.5 text-[8px] uppercase">
                            Now
                          </Badge>
                        )}
                      </div>
                      <span className="text-[10px] font-medium text-muted-foreground bg-muted px-2 py-0.5 rounded-full">
                        {slot.time}
                      </span>
                    </div>
                    {!slot.isBreak && (
                      <>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1 text-[10px] text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" /> {slot.room}
                          </span>
                          {user?.role === "student" && slot.teacher ? (
                            <span className="flex items-center gap-1">
                              <User className="h-3 w-3" /> {slot.teacher}
                            </span>
                          ) : slot.class ? (
                            <span className="flex items-center gap-1">
                              <BookOpen className="h-3 w-3" /> {slot.class}
                            </span>
                          ) : null}
                        </div>
                        {slot.topic && (
                          <p className="mt-2 text-[10px] text-muted-foreground/80 line-clamp-1 italic">
                            {" "}
                            Studying: {slot.topic}
                          </p>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground text-center">
            <CalendarIcon className="h-12 w-12 mb-4 opacity-5" />
            <p className="text-sm">No sessions scheduled for this day.</p>
          </div>
        )}
      </div>
    </div>
  );
}
