import { useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import {
  DEPARTMENTS,
  ALL_TEACHERS,
  ALL_CLASSES,
  ALL_STUDENTS,
  type Teacher,
  type ClassInfo,
  type StudentProfile,
  type TimetableSlot,
} from "@/data";
import {
  Building2,
  Users,
  GraduationCap,
  Plus,
  ArrowLeft,
  Crown,
  BookOpen,
  Phone,
  Mail,
  User,
  ChevronRight,
  ClipboardList,
  Search,
  Clock,
  ChevronLeft,
  Calendar as CalendarIcon,
  Trash2,
  Edit,
  Archive,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import {
  format,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isSameMonth,
  isToday,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  isWithinInterval,
  parseISO,
  isValid,
  startOfDay,
} from "date-fns";
import { type DateRange } from "react-day-picker";
import {
  CreateDepartmentDialog,
  AddTeacherDialog,
  CreateClassDialog,
  AddTeacherToClassDialog,
  AddStudentDialog,
  SemesterSettingsDialog,
  GraduateClassDialog,
  EditTeacherDialog,
  EditStudentDialog,
  EditSlotDialog,
  AddExamDialog,
  EditExamDialog,
} from "@/components/DepartmentDialogs";

// Constants
const DEFAULT_ATTENDANCE = 100;

// Helper function to safely get initials from a name
const getInitials = (name: string): string => {
  if (!name || typeof name !== "string") return "?";
  return (
    name
      .split(" ")
      .filter((part) => part.length > 0)
      .map((n) => n[0])
      .join("")
      .toUpperCase() || "?"
  );
};

type View =
  | { type: "list" }
  | { type: "department"; name: string }
  | { type: "class"; classInfo: ClassInfo }
  | { type: "student"; student: StudentProfile }
  | { type: "classAttendance"; classInfo: ClassInfo }
  | { type: "classTimetable"; classInfo: ClassInfo };

export default function DepartmentsPage() {
  const { user } = useAuth();
  const [view, setView] = useState<View>(() => {
    if (user?.role === "super_admin") return { type: "list" };
    if (
      user?.department &&
      (user.role === "hod" ||
        user.role === "class_head" ||
        user.role === "teacher")
    ) {
      return { type: "department", name: user.department };
    }
    return { type: "list" };
  });
  const [departments, setDepartments] = useState(DEPARTMENTS);
  const [teachers, setTeachers] = useState(ALL_TEACHERS);
  const [classes, setClasses] = useState(ALL_CLASSES);
  const [students, setStudents] = useState(ALL_STUDENTS);

  // Dialogs state
  const [showCreateDept, setShowCreateDept] = useState(false);
  const [showAddTeacher, setShowAddTeacher] = useState(false);
  const [showCreateClass, setShowCreateClass] = useState(false);
  const [showAddTeacherToClass, setShowAddTeacherToClass] = useState(false);
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [showEditSlot, setShowEditSlot] = useState(false);
  const [showSemSettings, setShowSemSettings] = useState(false);
  const [showAddExam, setShowAddExam] = useState(false);
  const [showGraduateClass, setShowGraduateClass] = useState(false);
  const [showArchived, setShowArchived] = useState(false);

  // Form state
  const [newDeptName, setNewDeptName] = useState("");
  const [newTeacherName, setNewTeacherName] = useState("");
  const [newTeacherEmail, setNewTeacherEmail] = useState("");
  const [newTeacherSubject, setNewTeacherSubject] = useState("");
  const [newClassName, setNewClassName] = useState("");
  const [newClassSemester, setNewClassSemester] = useState("");
  const [graduationName, setGraduationName] = useState("");
  const [selectedTeacherForClass, setSelectedTeacherForClass] = useState("");
  const [selectedDeptForClassAdd, setSelectedDeptForClassAdd] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [newTeacherSubjectsForClass, setNewTeacherSubjectsForClass] =
    useState("");
  const [selectedStudentForClass, setSelectedStudentForClass] = useState("");
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentRollNo, setNewStudentRollNo] = useState("");
  const [newStudentEmail, setNewStudentEmail] = useState("");
  const [newStudentDept, setNewStudentDept] = useState("");

  // Timetable state
  const [classTimetables, setClassTimetables] = useState<
    Record<string, Record<string, TimetableSlot[]>>
  >({});
  const [timetableExceptions, setTimetableExceptions] = useState<
    Record<string, Record<string, TimetableSlot[]>>
  >({});
  const [classTeacherSubjects, setClassTeacherSubjects] = useState<
    Record<string, Record<string, string[]>>
  >({});
  const [editingSlot, setEditingSlot] = useState<{
    day: string;
    period: number;
  } | null>(null);
  const [slotSubject, setSlotSubject] = useState("");
  const [slotTeacher, setSlotTeacher] = useState("");
  const [slotRoom, setSlotRoom] = useState("");
  const [slotStartTime, setSlotStartTime] = useState("");
  const [slotEndTime, setSlotEndTime] = useState("");

  const [newExamName, setNewExamName] = useState("");
  const [newExamHall, setNewExamHall] = useState("");
  const [newExamStart, setNewExamStart] = useState("");
  const [newExamEnd, setNewExamEnd] = useState("");

  // Calendar state
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [dayStatuses, setDayStatuses] = useState<
    Record<string, { type: string; note?: string }>
  >({});
  const [classExams, setClassExams] = useState<
    Record<
      string,
      Record<
        string,
        {
          id: string;
          name: string;
          hall: string;
          startTime: string;
          endTime: string;
        }[]
      >
    >
  >({});
  const [editingExam, setEditingExam] = useState<{
    id: string;
    name: string;
    hall: string;
    startTime: string;
    endTime: string;
  } | null>(null);
  const [showDailyView, setShowDailyView] = useState(false);
  const [semDateRange, setSemDateRange] = useState<DateRange | undefined>();
  const [editingSemesterName, setEditingSemesterName] = useState("");
  const [editingTeacher, setEditingTeacher] = useState<Teacher | null>(null);
  const [editingStudent, setEditingStudent] = useState<StudentProfile | null>(
    null,
  );

  const isSuperAdmin = user?.role === "super_admin";
  const isHod = user?.role === "hod";
  const canManage = isSuperAdmin || isHod;

  if (user?.role === "student") {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-muted-foreground p-8 text-center">
        <p>You are not authorized to access department management features.</p>
      </div>
    );
  }

  // Handlers
  const handleCreateDept = () => {
    if (!newDeptName.trim()) return;
    setDepartments((prev) => [
      ...prev,
      {
        name: newDeptName.trim(),
        totalStudents: 0,
        totalTeachers: 0,
        avgAttendance: 0,
      },
    ]);
    setNewDeptName("");
    setShowCreateDept(false);
    toast.success(`Department "${newDeptName.trim()}" created`);
  };

  const handleAddTeacher = (dept: string) => {
    if (!newTeacherName.trim() || !newTeacherEmail.trim()) return;
    const newTeacher: Teacher = {
      id: `t${Date.now()}`,
      name: newTeacherName.trim(),
      email: newTeacherEmail.trim(),
      department: dept,
      subjects: newTeacherSubject ? [newTeacherSubject.trim()] : [],
    };
    setTeachers((prev) => [...prev, newTeacher]);
    // Update department's teacher count
    setDepartments((prev) =>
      prev.map((d) =>
        d.name === dept ? { ...d, totalTeachers: d.totalTeachers + 1 } : d,
      ),
    );
    setNewTeacherName("");
    setNewTeacherEmail("");
    setNewTeacherSubject("");
    setShowAddTeacher(false);
    toast.success(`Teacher "${newTeacher.name}" added to ${dept}`);
  };

  const handleMakeHod = (teacherId: string, dept: string) => {
    setTeachers((prev) =>
      prev.map((t) =>
        t.department === dept ? { ...t, isHod: t.id === teacherId } : t,
      ),
    );
    const teacher = teachers.find((t) => t.id === teacherId);
    toast.success(`${teacher?.name} is now HOD of ${dept}`);
  };

  const handleCreateClass = (dept: string) => {
    if (!newClassName.trim()) return;
    const newClass: ClassInfo & { semester?: string } = {
      id: `c${Date.now()}`,
      name: newClassName.trim(),
      department: dept,
      semester: newClassSemester.trim(),
      teacherIds: [],
      studentIds: [],
    };
    setClasses((prev) => [...prev, newClass]);
    setNewClassName("");
    setNewClassSemester("");
    setShowCreateClass(false);
    toast.success(`Class "${newClass.name}" created in ${dept}`);
  };

  const handleAddTeacherToClass = (classId: string) => {
    if (!selectedTeacherForClass) return;
    const subjects = newTeacherSubjectsForClass
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
    if (subjects.length > 0) {
      setClassTeacherSubjects((prev) => ({
        ...prev,
        [classId]: {
          ...(prev[classId] || {}),
          [selectedTeacherForClass]: subjects,
        },
      }));
    }
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              teacherIds: [
                ...new Set([...c.teacherIds, selectedTeacherForClass]),
              ],
            }
          : c,
      ),
    );
    const teacher = teachers.find((t) => t.id === selectedTeacherForClass);
    toast.success(`${teacher?.name} added to class`);
    setSelectedTeacherForClass("");
    setSelectedDeptForClassAdd("");
    setNewTeacherSubjectsForClass("");
    setShowAddTeacherToClass(false);
  };

  const handleAddStudentToClass = (classId: string) => {
    if (!selectedStudentForClass && !newStudentName) return;

    const targetClass = classes.find((c) => c.id === classId);
    if (!targetClass) return;

    if (selectedStudentForClass) {
      // Add existing student to class - update student's class property
      setStudents((prev) =>
        prev.map((s) =>
          s.id === selectedStudentForClass
            ? { ...s, class: targetClass.name }
            : s,
        ),
      );
      setClasses((prev) =>
        prev.map((c) =>
          c.id === classId
            ? {
                ...c,
                studentIds: [
                  ...new Set([...c.studentIds, selectedStudentForClass]),
                ],
              }
            : c,
        ),
      );
      const student = students.find((s) => s.id === selectedStudentForClass);
      toast.success(`${student?.name || "Student"} added to class`);
    } else if (newStudentName && newStudentRollNo) {
      // Create new student and add to class
      const newStudent: StudentProfile = {
        id: `student-${Date.now()}`,
        name: newStudentName,
        rollNo: newStudentRollNo,
        email:
          newStudentEmail || `${newStudentRollNo.toLowerCase()}@school.edu`,
        department: newStudentDept || targetClass.department,
        class: targetClass.name,
        attendance: DEFAULT_ATTENDANCE,
      };
      setStudents((prev) => [...prev, newStudent]);
      setClasses((prev) =>
        prev.map((c) =>
          c.id === classId
            ? {
                ...c,
                studentIds: [...c.studentIds, newStudent.id],
              }
            : c,
        ),
      );
      // Update department's student count
      const dept = newStudentDept || targetClass.department;
      setDepartments((prev) =>
        prev.map((d) =>
          d.name === dept ? { ...d, totalStudents: d.totalStudents + 1 } : d,
        ),
      );
      toast.success(`${newStudent.name} created and added to class`);
    }
    setSelectedStudentForClass("");
    setNewStudentName("");
    setNewStudentRollNo("");
    setNewStudentEmail("");
    setNewStudentDept("");
    setShowAddStudent(false);
  };

  const handleSaveTimetableSlot = (classId: string, scope: string) => {
    if (!editingSlot) return;
    const { day, period } = editingSlot;
    const newSlot = {
      period,
      subject: slotSubject,
      teacher: slotTeacher,
      room: slotRoom,
      startTime: slotStartTime,
      endTime: slotEndTime,
    };

    if (scope === "day") {
      const dateKey = format(selectedDate, "yyyy-MM-dd");
      const currentTemplate = classTimetables[classId]?.[day] || [];
      const currentException = timetableExceptions[classId]?.[dateKey];
      const baseSlots = currentException || currentTemplate;
      const otherSlots = baseSlots.filter((s) => s.period !== period);
      setTimetableExceptions((prev) => ({
        ...prev,
        [classId]: {
          ...(prev[classId] || {}),
          [dateKey]: [...otherSlots, newSlot].sort(
            (a, b) => a.period - b.period,
          ),
        },
      }));
    } else {
      setClassTimetables((prev) => {
        const classTt = prev[classId] || {};
        const daySlots = classTt[day] || [];
        const otherSlots = daySlots.filter((s) => s.period !== period);
        return {
          ...prev,
          [classId]: {
            ...classTt,
            [day]: [...otherSlots, newSlot].sort((a, b) => a.period - b.period),
          },
        };
      });
    }
    setShowEditSlot(false);
    const scopeLabels: Record<string, string> = {
      day: "for today only",
      month: "for this month",
      semester: "for the whole semester (recurring)",
    };
    toast.success(`Timetable updated ${scopeLabels[scope]}`);
  };

  const handleMarkAsFree = () => {
    setSlotSubject("");
    setSlotTeacher("");
    setSlotRoom("");
    toast.info("Cleared slot details. Click Save to confirm.");
  };

  const handleRemoveTeacherFromDept = (teacherId: string) => {
    const teacher = teachers.find((t) => t.id === teacherId);
    const dept = teacher?.department;
    setTeachers((prev) => prev.filter((t) => t.id !== teacherId));
    setClasses((prev) =>
      prev.map((c) => ({
        ...c,
        teacherIds: c.teacherIds.filter((id) => id !== teacherId),
        classHead: c.classHead === teacherId ? undefined : c.classHead,
      })),
    );
    // Update department's teacher count
    if (dept) {
      setDepartments((prev) =>
        prev.map((d) =>
          d.name === dept
            ? { ...d, totalTeachers: Math.max(0, d.totalTeachers - 1) }
            : d,
        ),
      );
    }
    toast.success("Teacher removed from department");
  };

  const handleRemoveTeacherFromClass = (classId: string, teacherId: string) => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              teacherIds: c.teacherIds.filter((id) => id !== teacherId),
              classHead: c.classHead === teacherId ? undefined : c.classHead,
            }
          : c,
      ),
    );
    toast.success("Teacher removed from class");
  };

  const handleRemoveStudentFromClass = (studentId: string, classId: string) => {
    const student = students.find((s) => s.id === studentId);
    const dept = student?.department;
    // Remove student from class's studentIds array
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? { ...c, studentIds: c.studentIds.filter((id) => id !== studentId) }
          : c,
      ),
    );
    // Also remove the student from the students list
    setStudents((prev) => prev.filter((s) => s.id !== studentId));
    // Update department's student count
    if (dept) {
      setDepartments((prev) =>
        prev.map((d) =>
          d.name === dept
            ? { ...d, totalStudents: Math.max(0, d.totalStudents - 1) }
            : d,
        ),
      );
    }
    toast.success("Student removed from class");
  };

  const handleUpdateTeacher = () => {
    if (!editingTeacher) return;
    setTeachers((prev) =>
      prev.map((t) => (t.id === editingTeacher.id ? editingTeacher : t)),
    );
    setEditingTeacher(null);
    toast.success("Teacher details updated");
  };

  const handleUpdateStudent = () => {
    if (!editingStudent) return;
    setStudents((prev) =>
      prev.map((s) => (s.id === editingStudent.id ? editingStudent : s)),
    );
    setEditingStudent(null);
    toast.success("Student details updated");
  };

  const handleMarkDay = (status: string) => {
    const key = format(selectedDate, "yyyy-MM-dd");
    if (!status) {
      const newStatuses = { ...dayStatuses };
      delete newStatuses[key];
      setDayStatuses(newStatuses);
      toast.success(`Cleared mark for ${format(selectedDate, "MMM d")}`);
      return;
    }
    setDayStatuses((prev) => ({ ...prev, [key]: { type: status } }));
    toast.success(`Marked ${format(selectedDate, "MMM d")} as ${status}`);
  };

  const handleAddExam = (classId: string) => {
    if (!newExamName || !newExamHall || !newExamStart || !newExamEnd) {
      toast.error("Please fill all exam details");
      return;
    }
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    const newExam = {
      id: Date.now().toString(),
      name: newExamName,
      hall: newExamHall,
      startTime: newExamStart,
      endTime: newExamEnd,
    };
    setClassExams((prev) => ({
      ...prev,
      [classId]: {
        ...(prev[classId] || {}),
        [dateKey]: [...(prev[classId]?.[dateKey] || []), newExam],
      },
    }));
    setNewExamName("");
    setNewExamHall("");
    setNewExamStart("");
    setNewExamEnd("");
    setShowAddExam(false);
    toast.success("Exam added");
  };

  const handleUpdateExam = (classId: string) => {
    if (!editingExam) return;
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    setClassExams((prev) => ({
      ...prev,
      [classId]: {
        ...(prev[classId] || {}),
        [dateKey]: (prev[classId]?.[dateKey] || []).map((e) =>
          e.id === editingExam.id ? editingExam : e,
        ),
      },
    }));
    setEditingExam(null);
    toast.success("Exam updated");
  };

  const handleDeleteExam = (classId: string, examId: string) => {
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    setClassExams((prev) => ({
      ...prev,
      [classId]: {
        ...(prev[classId] || {}),
        [dateKey]:
          prev[classId]?.[dateKey]?.filter((e) => e.id !== examId) || [],
      },
    }));
    toast.success("Exam removed");
  };

  const handleMakeClassHead = (classId: string, teacherId: string) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, classHead: teacherId } : c)),
    );
    setTeachers((prev) =>
      prev.map((t) => {
        const cls = classes.find((c) => c.id === classId);
        if (t.id === teacherId) return { ...t, isClassHead: cls?.name };
        if (t.isClassHead === cls?.name)
          return { ...t, isClassHead: undefined };
        return t;
      }),
    );
    const teacher = teachers.find((t) => t.id === teacherId);
    toast.success(`${teacher?.name} is now Class Head`);
  };

  const handleSaveSemesterSettings = (classId: string) => {
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? {
              ...c,
              semester: editingSemesterName,
              semesterStart: semDateRange?.from
                ? format(semDateRange.from, "yyyy-MM-dd")
                : undefined,
              semesterEnd: semDateRange?.to
                ? format(semDateRange.to, "yyyy-MM-dd")
                : undefined,
            }
          : c,
      ),
    );
    setShowSemSettings(false);
    toast.success("Semester settings updated");
  };

  const handleGraduateClass = (classId: string) => {
    if (!graduationName.trim()) return;
    setClasses((prev) =>
      prev.map((c) =>
        c.id === classId
          ? { ...c, name: graduationName.trim(), isArchived: true }
          : c,
      ),
    );
    setShowGraduateClass(false);
    setGraduationName("");
    toast.success("Class graduated and archived");
  };

  const handleUnarchiveClass = (classId: string) => {
    setClasses((prev) =>
      prev.map((c) => (c.id === classId ? { ...c, isArchived: false } : c)),
    );
    toast.success("Class un-archived");
  };

  const handleRemoveDept = (deptName: string) => {
    if (
      window.confirm(
        `Are you sure you want to delete ${deptName}? This will remove all associated data.`,
      )
    ) {
      setDepartments((prev) => prev.filter((d) => d.name !== deptName));
      setTeachers((prev) => prev.filter((t) => t.department !== deptName));
      setClasses((prev) => prev.filter((c) => c.department !== deptName));
      toast.success(`Department "${deptName}" deleted`);
    }
  };

  const handleTimetableTeacherChange = (
    teacherId: string,
    currentClassId: string,
  ) => {
    setSlotTeacher(teacherId);
    const subjects =
      classTeacherSubjects[currentClassId]?.[teacherId] ||
      teachers.find((t) => t.id === teacherId)?.subjects ||
      [];
    if (subjects.length === 1) setSlotSubject(subjects[0]);
    else setSlotSubject("");
  };

  const getTeacherSubjectsForSlot = (classId: string, teacherId: string) => {
    return (
      classTeacherSubjects[classId]?.[teacherId] ||
      teachers.find((t) => t.id === teacherId)?.subjects ||
      []
    );
  };

  // ── RENDER: Department List ──
  if (view.type === "list") {
    return (
      <div className="page-container">
        <div className="page-header flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-foreground">Departments</h1>
            <p className="text-muted-foreground">All departments overview</p>
          </div>
          {isSuperAdmin && (
            <Button onClick={() => setShowCreateDept(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Create Department
            </Button>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {departments.map((d) => {
            const deptTeachers = teachers.filter(
              (t) => t.department === d.name,
            );
            const deptClasses = classes.filter((c) => c.department === d.name);
            const hod = deptTeachers.find((t) => t.isHod);
            return (
              <div
                key={d.name}
                className="stat-card space-y-4 cursor-pointer hover:border-primary/30 transition-colors"
                onClick={() => {
                  setView({ type: "department", name: d.name });
                  setShowArchived(false);
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="rounded-lg bg-primary/10 p-2.5">
                      <Building2 className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">
                        {d.name}
                      </h3>
                      {hod && (
                        <p className="text-xs text-muted-foreground">
                          HOD: {hod.name}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {isSuperAdmin && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveDept(d.name);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {d.totalStudents}
                    </p>
                    <p className="text-xs text-muted-foreground">Students</p>
                  </div>
                  <div>
                    <p className="text-lg font-bold text-foreground">
                      {deptTeachers.length}
                    </p>
                    <p className="text-xs text-muted-foreground">Teachers</p>
                  </div>
                  <div>
                    <p
                      className={`text-lg font-bold ${d.avgAttendance < 75 ? "text-destructive" : "text-success"}`}
                    >
                      {d.avgAttendance}%
                    </p>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                  </div>
                </div>
                <div className="text-xs text-muted-foreground">
                  {deptClasses.length} class
                  {deptClasses.length !== 1 ? "es" : ""}
                </div>
              </div>
            );
          })}
        </div>

        <CreateDepartmentDialog
          open={showCreateDept}
          onOpenChange={setShowCreateDept}
          value={newDeptName}
          onValueChange={setNewDeptName}
          onConfirm={handleCreateDept}
        />
      </div>
    );
  }

  // ── RENDER: Department Detail ──
  if (view.type === "department") {
    const dept = view.name;
    const deptTeachers = teachers.filter((t) => t.department === dept);
    const deptClasses = classes.filter((c) => c.department === dept);
    const hod = deptTeachers.find((t) => t.isHod);
    const displayedClasses = showArchived
      ? deptClasses.filter((c) => c.isArchived)
      : deptClasses.filter((c) => !c.isArchived);
    const canManageDept = isSuperAdmin || (isHod && user?.department === dept);

    return (
      <div className="page-container">
        <div className="page-header">
          {isSuperAdmin && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setView({ type: "list" })}
              className="gap-2 mb-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to Departments
            </Button>
          )}
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">{dept}</h1>
              {hod && <p className="text-muted-foreground">HOD: {hod.name}</p>}
            </div>
          </div>
        </div>

        {/* Teachers Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> Teachers (
              {deptTeachers.length})
            </h2>
            {canManageDept && (
              <Button
                size="sm"
                onClick={() => setShowAddTeacher(true)}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Teacher
              </Button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {deptTeachers.map((t) => (
              <div
                key={t.id}
                className="stat-card flex flex-wrap items-center gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(t.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground flex flex-wrap items-center gap-2">
                      {t.name}
                      {t.isHod && (
                        <Badge variant="secondary" className="text-xs">
                          HOD
                        </Badge>
                      )}
                      {t.isClassHead && (
                        <Badge variant="outline" className="text-xs">
                          CH: {t.isClassHead}
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {t.department}
                    </p>
                  </div>
                </div>
                {isSuperAdmin && (
                  <div className="flex items-center gap-2 ml-auto shrink-0">
                    {!t.isHod && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleMakeHod(t.id, dept)}
                        className="gap-1 text-xs"
                      >
                        <Crown className="h-3 w-3" /> Make HOD
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                      onClick={() => setEditingTeacher(t)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                      onClick={() => handleRemoveTeacherFromDept(t.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Classes Section */}
        <div className="space-y-4 mt-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-primary" />{" "}
              {showArchived ? "Archived Classes" : "Classes"} (
              {displayedClasses.length})
            </h2>
            <div className="flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setShowArchived(!showArchived)}
                className="gap-2"
              >
                <Archive className="h-4 w-4" />{" "}
                {showArchived ? "Show Active" : "Archived Files"}
              </Button>
              {canManageDept && !showArchived && (
                <Button
                  size="sm"
                  onClick={() => setShowCreateClass(true)}
                  className="gap-2"
                >
                  <Plus className="h-4 w-4" /> Create Class
                </Button>
              )}
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {displayedClasses.map((cls) => {
              const classStudents = students.filter(
                (s) => s.class === cls.name,
              );
              const classHeadTeacher = teachers.find(
                (t) => t.id === cls.classHead,
              );
              const avgAttendance = classStudents.length
                ? Math.round(
                    classStudents.reduce((sum, s) => sum + s.attendance, 0) /
                      classStudents.length,
                  )
                : 0;
              return (
                <div
                  key={cls.id}
                  onClick={() => setView({ type: "class", classInfo: cls })}
                  className="stat-card space-y-3 cursor-pointer hover:border-primary/30 transition-colors group relative"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold text-foreground flex items-center gap-2">
                      {cls.name}
                      {cls.isArchived && (
                        <Badge variant="secondary" className="text-xs">
                          Archived
                        </Badge>
                      )}
                    </h3>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                  {classHeadTeacher && (
                    <p className="text-xs text-muted-foreground">
                      Class Head: {classHeadTeacher.name}
                    </p>
                  )}
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      {classStudents.length} students
                    </span>
                  </div>
                  <div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">
                        Avg Attendance
                      </span>
                      <span
                        className={
                          avgAttendance < 75
                            ? "text-destructive"
                            : "text-success"
                        }
                      >
                        {avgAttendance}%
                      </span>
                    </div>
                    <Progress value={avgAttendance} className="h-1.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <AddTeacherDialog
          open={showAddTeacher}
          onOpenChange={setShowAddTeacher}
          department={dept}
          name={newTeacherName}
          email={newTeacherEmail}
          subject={newTeacherSubject}
          onNameChange={setNewTeacherName}
          onEmailChange={setNewTeacherEmail}
          onSubjectChange={setNewTeacherSubject}
          onConfirm={() => handleAddTeacher(dept)}
        />

        <CreateClassDialog
          open={showCreateClass}
          onOpenChange={setShowCreateClass}
          department={dept}
          className={newClassName}
          semester={newClassSemester}
          onClassNameChange={setNewClassName}
          onSemesterChange={setNewClassSemester}
          onConfirm={() => handleCreateClass(dept)}
        />

        <EditTeacherDialog
          open={!!editingTeacher}
          onOpenChange={(open) => !open && setEditingTeacher(null)}
          teacher={editingTeacher}
          onTeacherChange={setEditingTeacher}
          onConfirm={handleUpdateTeacher}
        />
      </div>
    );
  }

  // ── RENDER: Class Detail ──
  if (view.type === "class") {
    const cls = view.classInfo;
    const currentClass = classes.find((c) => c.id === cls.id) || cls;
    const extendedClass = currentClass;
    const classStudents = students.filter((s) => s.class === currentClass.name);
    const classTeachersList = currentClass.teacherIds
      .map((tid) => teachers.find((t) => t.id === tid))
      .filter(Boolean) as Teacher[];
    const classHeadTeacher = teachers.find(
      (t) => t.id === currentClass.classHead,
    );
    const filteredStudents = classStudents.filter(
      (s) =>
        s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.rollNo.toLowerCase().includes(searchQuery.toLowerCase()),
    );

    return (
      <div className="page-container">
        <div className="page-header">
          <Button
            variant="ghost"
            size="sm"
            onClick={() =>
              setView({ type: "department", name: currentClass.department })
            }
            className="gap-2 mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {currentClass.department}
          </Button>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
            <div>
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {currentClass.name}
                {extendedClass.semester && (
                  <Badge variant="outline" className="text-base font-normal">
                    {extendedClass.semester}
                  </Badge>
                )}
              </h1>
              {classHeadTeacher && (
                <p className="text-muted-foreground">
                  Class Head: {classHeadTeacher.name}
                </p>
              )}
            </div>
            <div className="flex flex-wrap gap-2 mt-2 sm:mt-0">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() =>
                  setView({ type: "classAttendance", classInfo: currentClass })
                }
              >
                <ClipboardList className="h-4 w-4" /> Class Attendance
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={() => {
                  const start = extendedClass.semesterStart
                    ? parseISO(extendedClass.semesterStart)
                    : undefined;
                  const end = extendedClass.semesterEnd
                    ? parseISO(extendedClass.semesterEnd)
                    : undefined;
                  const now = new Date();
                  if (
                    start &&
                    end &&
                    isValid(start) &&
                    isValid(end) &&
                    start <= end
                  ) {
                    if (!isWithinInterval(now, { start, end }))
                      setCurrentMonth(start);
                    else setCurrentMonth(now);
                  } else setCurrentMonth(now);
                  setView({ type: "classTimetable", classInfo: currentClass });
                }}
              >
                <Clock className="h-4 w-4" /> Timetable
              </Button>
              {canManage && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-2"
                    onClick={() => {
                      setEditingSemesterName(extendedClass.semester || "");
                      setSemDateRange({
                        from: extendedClass.semesterStart
                          ? parseISO(extendedClass.semesterStart)
                          : undefined,
                        to: extendedClass.semesterEnd
                          ? parseISO(extendedClass.semesterEnd)
                          : undefined,
                      });
                      setShowSemSettings(true);
                    }}
                  >
                    <CalendarIcon className="h-4 w-4" /> Semester Settings
                  </Button>
                  {currentClass.isArchived ? (
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => handleUnarchiveClass(currentClass.id)}
                    >
                      <Archive className="h-4 w-4" /> Unarchive Class
                    </Button>
                  ) : (
                    <Button
                      variant="destructive"
                      size="sm"
                      className="gap-2"
                      onClick={() => {
                        setGraduationName(`${currentClass.name} (Graduated)`);
                        setShowGraduateClass(true);
                      }}
                    >
                      <GraduationCap className="h-4 w-4" /> Graduate Class
                    </Button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="stat-card text-center">
            <p className="text-2xl font-bold text-foreground">
              {classStudents.length}
            </p>
            <p className="text-xs text-muted-foreground">Students</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-2xl font-bold text-foreground">
              {classTeachersList.length}
            </p>
            <p className="text-xs text-muted-foreground">Teachers</p>
          </div>
        </div>

        {/* Teachers in class */}
        <div className="space-y-4 mb-8">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <Users className="h-5 w-5 text-primary" /> Teachers
            </h2>
            {canManage && (
              <Button
                size="sm"
                onClick={() => setShowAddTeacherToClass(true)}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Teacher
              </Button>
            )}
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {classTeachersList.map((t) => (
              <div
                key={t.id}
                className="stat-card flex flex-wrap items-center gap-3"
              >
                <div className="flex items-center gap-3 min-w-0 flex-1">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {getInitials(t.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="font-medium text-foreground flex flex-wrap items-center gap-2">
                      {t.name}
                      {currentClass.classHead === t.id && (
                        <Badge variant="secondary" className="text-xs">
                          Class Head
                        </Badge>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground truncate">
                      {(
                        classTeacherSubjects[currentClass.id]?.[t.id] ||
                        t.subjects
                      ).join(", ")}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {t.department}
                    </p>
                  </div>
                </div>
                {canManage && (
                  <div className="flex items-center gap-2 ml-auto shrink-0">
                    {currentClass.classHead !== t.id && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() =>
                          handleMakeClassHead(currentClass.id, t.id)
                        }
                        className="gap-1 text-xs"
                      >
                        <Crown className="h-3 w-3" /> Make Class Head
                      </Button>
                    )}
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted"
                      onClick={() => setEditingTeacher(t)}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                      onClick={() =>
                        handleRemoveTeacherFromClass(currentClass.id, t.id)
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Students */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-primary" /> Students (
              {classStudents.length})
            </h2>
            {canManage && (
              <Button
                size="sm"
                onClick={() => setShowAddStudent(true)}
                className="gap-2"
              >
                <Plus className="h-4 w-4" /> Add Student
              </Button>
            )}
          </div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search students..."
              className="pl-10"
            />
          </div>
          <div className="space-y-2">
            {filteredStudents.map((s) => (
              <div
                key={s.id}
                className="stat-card flex items-center justify-between cursor-pointer hover:border-primary/30 transition-colors group"
                onClick={() => setView({ type: "student", student: s })}
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/10 text-sm font-semibold text-success">
                    {getInitials(s.name)}
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.rollNo}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <p
                      className={`text-sm font-bold ${s.attendance < 75 ? "text-destructive" : "text-success"}`}
                    >
                      {s.attendance}%
                    </p>
                    <p className="text-xs text-muted-foreground">Attendance</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  {canManage && (
                    <div className="flex items-center">
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-muted-foreground hover:text-foreground hover:bg-muted opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditingStudent(s);
                        }}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleRemoveStudentFromClass(s.id, currentClass.id);
                        }}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        <AddTeacherToClassDialog
          open={showAddTeacherToClass}
          onOpenChange={setShowAddTeacherToClass}
          className={currentClass.name}
          departments={departments}
          teachers={teachers}
          classTeacherIds={currentClass.teacherIds}
          selectedDept={selectedDeptForClassAdd}
          selectedTeacher={selectedTeacherForClass}
          subjects={newTeacherSubjectsForClass}
          onDeptChange={setSelectedDeptForClassAdd}
          onTeacherChange={setSelectedTeacherForClass}
          onSubjectsChange={setNewTeacherSubjectsForClass}
          onConfirm={() => handleAddTeacherToClass(currentClass.id)}
        />

        <AddStudentDialog
          open={showAddStudent}
          onOpenChange={setShowAddStudent}
          className={currentClass.name}
          existingStudentIds={currentClass.studentIds}
          students={students}
          selectedStudentId={selectedStudentForClass}
          name={newStudentName}
          rollNo={newStudentRollNo}
          email={newStudentEmail}
          selectedDept={newStudentDept}
          onSelectedStudentIdChange={setSelectedStudentForClass}
          onNameChange={setNewStudentName}
          onRollNoChange={setNewStudentRollNo}
          onEmailChange={setNewStudentEmail}
          onDeptChange={setNewStudentDept}
          onConfirm={() => handleAddStudentToClass(currentClass.id)}
        />

        <SemesterSettingsDialog
          open={showSemSettings}
          onOpenChange={setShowSemSettings}
          semesterName={editingSemesterName}
          dateRange={semDateRange}
          onSemesterNameChange={setEditingSemesterName}
          onDateRangeChange={setSemDateRange}
          onConfirm={() => handleSaveSemesterSettings(currentClass.id)}
        />

        <GraduateClassDialog
          open={showGraduateClass}
          onOpenChange={setShowGraduateClass}
          value={graduationName}
          onValueChange={setGraduationName}
          onConfirm={() => handleGraduateClass(currentClass.id)}
        />

        <EditTeacherDialog
          open={!!editingTeacher}
          onOpenChange={(open) => !open && setEditingTeacher(null)}
          teacher={editingTeacher}
          onTeacherChange={setEditingTeacher}
          onConfirm={handleUpdateTeacher}
        />

        <EditStudentDialog
          open={!!editingStudent}
          onOpenChange={(open) => !open && setEditingStudent(null)}
          student={editingStudent}
          onStudentChange={setEditingStudent}
          onConfirm={handleUpdateStudent}
        />
      </div>
    );
  }

  // ── RENDER: Student Profile ──
  if (view.type === "student") {
    const s = view.student;
    const studentClass = classes.find((c) => c.name === s.class);
    return (
      <div className="page-container">
        <div className="page-header">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              if (studentClass)
                setView({ type: "class", classInfo: studentClass });
              else setView({ type: "list" });
            }}
            className="gap-2 mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {s.class}
          </Button>
          <h1 className="text-2xl font-bold text-foreground">
            Student Profile
          </h1>
        </div>

        <div className="stat-card space-y-6">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-xl font-bold text-primary">
              {getInitials(s.name)}
            </div>
            <div>
              <h2 className="text-xl font-bold text-foreground">{s.name}</h2>
              <p className="text-muted-foreground">{s.rollNo}</p>
              <div className="flex gap-2 mt-1">
                <Badge variant="outline">{s.department}</Badge>
                <Badge variant="secondary">{s.class}</Badge>
              </div>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2 text-sm">
              <Mail className="h-4 w-4 text-muted-foreground" />
              <span className="text-foreground">{s.email}</span>
            </div>
            {s.phone && (
              <div className="flex items-center gap-2 text-sm">
                <Phone className="h-4 w-4 text-muted-foreground" />
                <span className="text-foreground">{s.phone}</span>
              </div>
            )}
            {s.guardian && (
              <div className="flex items-center gap-2 text-sm">
                <User className="h-4 w-4 text-muted-foreground" />
                <span className="text-muted-foreground">Guardian:</span>
                <span className="text-foreground">{s.guardian}</span>
              </div>
            )}
          </div>

          <div className="space-y-3">
            <h3 className="font-semibold text-foreground">Attendance</h3>
            <div className="flex items-center gap-4">
              <div className="relative flex h-24 w-24 items-center justify-center">
                <svg className="h-24 w-24 -rotate-90" viewBox="0 0 36 36">
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    strokeWidth="3"
                    className="stroke-muted"
                  />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    strokeWidth="3"
                    strokeDasharray={`${s.attendance} ${100 - s.attendance}`}
                    className={
                      s.attendance < 75
                        ? "stroke-destructive"
                        : "stroke-success"
                    }
                    strokeLinecap="round"
                  />
                </svg>
                <span
                  className={`absolute text-lg font-bold ${s.attendance < 75 ? "text-destructive" : "text-success"}`}
                >
                  {s.attendance}%
                </span>
              </div>
              <div className="space-y-2 flex-1">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Status</span>
                  <Badge
                    className={
                      s.attendance >= 75
                        ? "bg-success/10 text-success border-success/20"
                        : "bg-destructive/10 text-destructive border-destructive/20"
                    }
                  >
                    {s.attendance >= 75 ? "Good Standing" : "Low Attendance"}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Department</span>
                  <span className="text-foreground">{s.department}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Class</span>
                  <span className="text-foreground">{s.class}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── RENDER: Class Timetable ──
  if (view.type === "classTimetable") {
    const cls = view.classInfo;
    const currentClass = classes.find((c) => c.id === cls.id) || cls;
    const extendedClass = currentClass;
    const classTeachersList = currentClass.teacherIds
      .map((tid) => teachers.find((t) => t.id === tid))
      .filter(Boolean) as Teacher[];
    const periods = [1, 2, 3, 4, 5, 6];
    const timetable = classTimetables[currentClass.id] || {};

    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);
    const calendarDays = eachDayOfInterval({ start: startDate, end: endDate });
    const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    let minDate: Date | undefined;
    let maxDate: Date | undefined;
    if (extendedClass.semesterStart) {
      const d = parseISO(extendedClass.semesterStart);
      if (isValid(d)) minDate = startOfMonth(d);
    }
    if (extendedClass.semesterEnd) {
      const d = parseISO(extendedClass.semesterEnd);
      if (isValid(d)) maxDate = endOfMonth(d);
    }

    const selectedDayName = format(selectedDate, "EEEE");
    const dateKey = format(selectedDate, "yyyy-MM-dd");
    const dayStatus = dayStatuses[dateKey]?.type;
    const examsForDay = classExams[currentClass.id]?.[dateKey] || [];
    const exceptionSlots = timetableExceptions[currentClass.id]?.[dateKey];
    const daySlots = exceptionSlots || timetable[selectedDayName] || [];

    const teacherSubjects = getTeacherSubjectsForSlot(
      currentClass.id,
      slotTeacher,
    );

    // ── Full Screen Calendar View ──
    if (!showDailyView) {
      return (
        <div className="page-container">
          <div className="page-header">
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                setView({ type: "class", classInfo: currentClass })
              }
              className="gap-2 mb-2"
            >
              <ArrowLeft className="h-4 w-4" /> Back to {currentClass.name}
            </Button>
            <div className="flex items-center justify-between">
              <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
                {currentClass.name} — Calendar
                {extendedClass.semester && (
                  <Badge variant="outline" className="text-base font-normal">
                    {extendedClass.semester}
                  </Badge>
                )}
              </h1>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
                  disabled={
                    minDate
                      ? isSameMonth(currentMonth, minDate) ||
                        currentMonth < minDate
                      : false
                  }
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="min-w-[140px] text-center font-medium text-lg">
                  {format(currentMonth, "MMMM yyyy")}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
                  disabled={
                    maxDate
                      ? isSameMonth(currentMonth, maxDate) ||
                        currentMonth > maxDate
                      : false
                  }
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>

          <div className="stat-card p-6">
            <div className="grid grid-cols-7 gap-4 mb-4">
              {weekDays.map((day) => (
                <div
                  key={day}
                  className="text-center text-sm font-medium text-muted-foreground uppercase tracking-wider"
                >
                  {day}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-4">
              {calendarDays.map((day, i) => {
                const isCurrentMonth = isSameMonth(day, monthStart);
                const isTodayDate = isToday(day);
                const status = dayStatuses[format(day, "yyyy-MM-dd")]?.type;
                const dayExams =
                  classExams[currentClass.id]?.[format(day, "yyyy-MM-dd")] ||
                  [];
                const hasException =
                  !!timetableExceptions[currentClass.id]?.[
                    format(day, "yyyy-MM-dd")
                  ];
                let isSemDay = false;
                if (extendedClass.semesterStart && extendedClass.semesterEnd) {
                  const start = parseISO(extendedClass.semesterStart);
                  const end = parseISO(extendedClass.semesterEnd);
                  if (isValid(start) && isValid(end))
                    isSemDay = isWithinInterval(day, {
                      start: startOfDay(start),
                      end: startOfDay(end),
                    });
                }
                return (
                  <div
                    key={i}
                    onClick={() => {
                      setSelectedDate(day);
                      setShowDailyView(true);
                    }}
                    className={`min-h-[100px] rounded-lg border p-3 transition-all cursor-pointer hover:shadow-md ${isCurrentMonth ? "bg-card border-border" : "bg-muted/20 border-transparent text-muted-foreground/50"} ${isTodayDate ? "ring-2 ring-primary ring-offset-2" : ""} ${!isTodayDate && isSemDay && isCurrentMonth ? "bg-primary/5" : ""} ${status === "Holiday" ? "bg-destructive/5 border-destructive/20" : ""} ${dayExams.length > 0 ? "bg-warning/5 border-warning/20" : ""}`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span
                        className={`text-sm font-medium ${isTodayDate ? "text-primary" : ""}`}
                      >
                        {format(day, "d")}
                      </span>
                      {hasException && !status && (
                        <Badge
                          variant="outline"
                          className="text-[10px] h-5 px-1"
                        >
                          Modified
                        </Badge>
                      )}
                    </div>
                    {status && (
                      <div
                        className={`text-xs font-medium rounded px-1.5 py-0.5 truncate ${status === "Holiday" ? "text-destructive bg-destructive/10" : "text-warning-foreground bg-warning/20"}`}
                      >
                        {status}
                      </div>
                    )}
                    {dayExams.length > 0 && (
                      <p className="text-[10px] text-muted-foreground mt-1 truncate">
                        {dayExams.length} Exam{dayExams.length > 1 ? "s" : ""}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      );
    }

    // ── Daily Detail View ──
    return (
      <div className="page-container">
        <div className="page-header">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDailyView(false)}
            className="gap-2 mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Calendar
          </Button>
          <h1 className="text-2xl font-bold text-foreground flex items-center gap-2">
            {format(selectedDate, "EEEE, MMMM do")}
          </h1>
        </div>

        <div className="mb-6 rounded-lg border bg-card p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-xl font-bold text-primary">
                {format(selectedDate, "d")}
              </div>
              <div>
                <h3 className="font-semibold text-foreground">
                  {format(selectedDate, "EEEE")}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {format(selectedDate, "MMMM yyyy")}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                variant={dayStatus === "Holiday" ? "destructive" : "outline"}
                size="sm"
                onClick={() => handleMarkDay("Holiday")}
              >
                Holiday
              </Button>
              {canManage && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddExam(true)}
                >
                  Exam
                </Button>
              )}
              {dayStatus && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleMarkDay("")}
                >
                  Clear Mark
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="mb-6 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
              <ClipboardList className="h-5 w-5 text-warning" /> Scheduled Exams
            </h3>
          </div>
          {examsForDay.length > 0 ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {examsForDay.map((exam) => (
                <div
                  key={exam.id}
                  className="rounded-lg border border-l-4 border-l-warning bg-card p-4 shadow-sm"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-bold text-foreground">{exam.name}</h4>
                      <p className="text-sm text-muted-foreground">
                        Building/Hall:{" "}
                        <span className="font-medium text-foreground">
                          {exam.hall}
                        </span>
                      </p>
                      <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        {exam.startTime} - {exam.endTime}
                      </div>
                    </div>
                    {canManage && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => setEditingExam(exam)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground italic">
              No exams scheduled for this day.
            </p>
          )}
        </div>

        <div className="stat-card">
          {dayStatus === "Holiday" ? (
            <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
              <CalendarIcon className="h-12 w-12 mb-4 opacity-20" />
              <p>No classes scheduled (Holiday)</p>
            </div>
          ) : (
            <div className="space-y-3">
              {periods.map((p) => {
                const slot = daySlots.find((s) => s.period === p);
                return (
                  <div
                    key={p}
                    className={`flex items-center gap-4 p-3 rounded-lg border transition-all ${slot?.subject ? "bg-card border-border" : "bg-muted/20 border-transparent"} ${canManage ? "cursor-pointer hover:border-primary/50 hover:shadow-sm" : ""}`}
                    onClick={() => {
                      if (!canManage) return;
                      setEditingSlot({ day: selectedDayName, period: p });
                      setSlotSubject(slot?.subject || "");
                      setSlotTeacher(slot?.teacher || "");
                      setSlotRoom(slot?.room || "");
                      setSlotStartTime(slot?.startTime || "");
                      setSlotEndTime(slot?.endTime || "");
                      setShowEditSlot(true);
                    }}
                  >
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-muted font-medium text-muted-foreground">
                      P{p}
                    </div>
                    <div className="flex-1">
                      {slot?.subject ? (
                        <>
                          <p className="font-medium text-foreground">
                            {slot.subject}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {teachers.find((t) => t.id === slot.teacher)
                              ?.name || "Unknown Teacher"}{" "}
                            • {slot.room || "No Room"}
                          </p>
                        </>
                      ) : (
                        <p className="text-muted-foreground italic">
                          Free Period
                        </p>
                      )}
                    </div>
                    {canManage && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground/50" />
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <EditSlotDialog
          open={showEditSlot}
          onOpenChange={setShowEditSlot}
          editingSlot={editingSlot}
          slotSubject={slotSubject}
          slotTeacher={slotTeacher}
          slotRoom={slotRoom}
          slotStartTime={slotStartTime}
          slotEndTime={slotEndTime}
          teachers={classTeachersList}
          teacherSubjects={teacherSubjects}
          onSubjectChange={setSlotSubject}
          onTeacherChange={(val) =>
            handleTimetableTeacherChange(val, currentClass.id)
          }
          onRoomChange={setSlotRoom}
          onStartTimeChange={setSlotStartTime}
          onEndTimeChange={setSlotEndTime}
          onMarkAsFree={handleMarkAsFree}
          onSaveForDay={() => handleSaveTimetableSlot(currentClass.id, "day")}
          onSaveForSemester={() =>
            handleSaveTimetableSlot(currentClass.id, "semester")
          }
        />

        <AddExamDialog
          open={showAddExam}
          onOpenChange={setShowAddExam}
          examName={newExamName}
          examHall={newExamHall}
          examStart={newExamStart}
          examEnd={newExamEnd}
          onExamNameChange={setNewExamName}
          onExamHallChange={setNewExamHall}
          onExamStartChange={setNewExamStart}
          onExamEndChange={setNewExamEnd}
          onConfirm={() => handleAddExam(currentClass.id)}
        />

        <EditExamDialog
          open={!!editingExam}
          onOpenChange={(open) => !open && setEditingExam(null)}
          exam={editingExam}
          onExamChange={setEditingExam}
          onDelete={() => {
            if (editingExam) handleDeleteExam(currentClass.id, editingExam.id);
            setEditingExam(null);
          }}
          onConfirm={() => handleUpdateExam(currentClass.id)}
        />
      </div>
    );
  }

  // ── RENDER: Class Attendance ──
  if (view.type === "classAttendance") {
    const cls = view.classInfo;
    const currentClass = classes.find((c) => c.id === cls.id) || cls;
    const classStudents = students.filter((s) => s.class === currentClass.name);
    const sorted = [...classStudents].sort(
      (a, b) => a.attendance - b.attendance,
    );
    const avgAttendance = classStudents.length
      ? Math.round(
          classStudents.reduce((sum, s) => sum + s.attendance, 0) /
            classStudents.length,
        )
      : 0;
    const lowCount = classStudents.filter((s) => s.attendance < 75).length;

    return (
      <div className="page-container">
        <div className="page-header">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setView({ type: "class", classInfo: currentClass })}
            className="gap-2 mb-2"
          >
            <ArrowLeft className="h-4 w-4" /> Back to {currentClass.name}
          </Button>
          <h1 className="text-2xl font-bold text-foreground">
            {currentClass.name} — Attendance
          </h1>
        </div>

        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="stat-card text-center">
            <p
              className={`text-2xl font-bold ${avgAttendance < 75 ? "text-destructive" : "text-success"}`}
            >
              {avgAttendance}%
            </p>
            <p className="text-xs text-muted-foreground">Average</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-2xl font-bold text-foreground">
              {classStudents.length}
            </p>
            <p className="text-xs text-muted-foreground">Total Students</p>
          </div>
          <div className="stat-card text-center">
            <p className="text-2xl font-bold text-destructive">{lowCount}</p>
            <p className="text-xs text-muted-foreground">Below 75%</p>
          </div>
        </div>

        <div className="space-y-2">
          {sorted.map((s) => (
            <div
              key={s.id}
              className="stat-card flex items-center justify-between"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-sm font-semibold text-foreground">
                  {getInitials(s.name)}
                </div>
                <div>
                  <p className="font-medium text-foreground">{s.name}</p>
                  <p className="text-xs text-muted-foreground">{s.rollNo}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 min-w-[140px]">
                <Progress value={s.attendance} className="h-2 flex-1" />
                <span
                  className={`text-sm font-bold min-w-[40px] text-right ${s.attendance < 75 ? "text-destructive" : "text-success"}`}
                >
                  {s.attendance}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return null;
}
