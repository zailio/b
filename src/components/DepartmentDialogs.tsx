// All dialogs used by DepartmentsPage, grouped by what they manage.
import type { ReactNode } from "react";
import { Clock } from "lucide-react";
import { format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { DepartmentStats, StudentProfile, Teacher } from "@/data";

// A labelled form field: <Label> above its input.
function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      {children}
    </div>
  );
}

// ─── Department dialogs ──────────────────────────────────────────────────

interface CreateDepartmentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onValueChange: (value: string) => void;
  onConfirm: () => void;
}

export function CreateDepartmentDialog({
  open,
  onOpenChange,
  value,
  onValueChange,
  onConfirm,
}: CreateDepartmentDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Department</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Department Name">
            <Input
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              placeholder="e.g. MCA, BSc Physics"
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={!value.trim()}>
            Create
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department: string;
  name: string;
  email: string;
  subject: string;
  onNameChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onSubjectChange: (value: string) => void;
  onConfirm: () => void;
}

export function AddTeacherDialog({
  open,
  onOpenChange,
  department,
  name,
  email,
  subject,
  onNameChange,
  onEmailChange,
  onSubjectChange,
  onConfirm,
}: AddTeacherDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Teacher to {department}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Name">
            <Input
              value={name}
              onChange={(e) => onNameChange(e.target.value)}
              placeholder="Full name"
            />
          </Field>
          <Field label="Email">
            <Input
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="email@college.edu"
            />
          </Field>
          <Field label="Subject">
            <Input
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              placeholder="Primary subject"
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={!name.trim() || !email.trim()}>
            Add Teacher
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  teacher: Teacher | null;
  onTeacherChange: (teacher: Teacher | null) => void;
  onConfirm: () => void;
}

export function EditTeacherDialog({
  open,
  onOpenChange,
  teacher,
  onTeacherChange,
  onConfirm,
}: EditTeacherDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => !isOpen && onTeacherChange(null)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Teacher Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Name">
            <Input
              value={teacher?.name || ""}
              onChange={(e) =>
                onTeacherChange(
                  teacher ? { ...teacher, name: e.target.value } : null,
                )
              }
            />
          </Field>
          <Field label="Email">
            <Input
              value={teacher?.email || ""}
              onChange={(e) =>
                onTeacherChange(
                  teacher ? { ...teacher, email: e.target.value } : null,
                )
              }
            />
          </Field>
          <Field label="Subjects (comma separated)">
            <Input
              value={teacher?.subjects.join(", ") || ""}
              onChange={(e) =>
                onTeacherChange(
                  teacher
                    ? {
                        ...teacher,
                        subjects: e.target.value
                          .split(",")
                          .map((s) => s.trim())
                          .filter(Boolean),
                      }
                    : null,
                )
              }
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onTeacherChange(null)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface CreateClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  department: string;
  className: string;
  semester: string;
  onClassNameChange: (value: string) => void;
  onSemesterChange: (value: string) => void;
  onConfirm: () => void;
}

export function CreateClassDialog({
  open,
  onOpenChange,
  department,
  className,
  semester,
  onClassNameChange,
  onSemesterChange,
  onConfirm,
}: CreateClassDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create Class in {department}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Class Name">
            <Input
              value={className}
              onChange={(e) => onClassNameChange(e.target.value)}
              placeholder="e.g. BCA S5"
            />
          </Field>
          <Field label="Semester">
            <Input
              value={semester}
              onChange={(e) => onSemesterChange(e.target.value)}
              placeholder="e.g. Semester 5"
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={!className.trim()}>
            Create Class
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Class dialogs ───────────────────────────────────────────────────────

interface AddTeacherToClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  departments: DepartmentStats[];
  teachers: Teacher[];
  classTeacherIds: string[];
  selectedDept: string;
  selectedTeacher: string;
  subjects: string;
  onDeptChange: (value: string) => void;
  onTeacherChange: (value: string) => void;
  onSubjectsChange: (value: string) => void;
  onConfirm: () => void;
}

export function AddTeacherToClassDialog({
  open,
  onOpenChange,
  className,
  departments,
  teachers,
  classTeacherIds,
  selectedDept,
  selectedTeacher,
  subjects,
  onDeptChange,
  onTeacherChange,
  onSubjectsChange,
  onConfirm,
}: AddTeacherToClassDialogProps) {
  const availableTeachers = teachers.filter(
    (t) => t.department === selectedDept && !classTeacherIds.includes(t.id),
  );

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen);
        if (!isOpen) {
          onDeptChange("");
          onTeacherChange("");
          onSubjectsChange("");
        }
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Teacher to {className}</DialogTitle>
        </DialogHeader>
        <p className="text-sm text-muted-foreground">
          Select a department first, then choose a teacher.
        </p>
        <div className="space-y-4 py-4">
          <Field label="Select Department">
            <Select
              value={selectedDept}
              onValueChange={(val) => {
                onDeptChange(val);
                onTeacherChange("");
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((d) => (
                  <SelectItem key={d.name} value={d.name}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>

          {selectedDept && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label>Select Teacher</Label>
              <Select value={selectedTeacher} onValueChange={onTeacherChange}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a teacher" />
                </SelectTrigger>
                <SelectContent>
                  {availableTeachers.length > 0 ? (
                    availableTeachers.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.name} ({t.subjects.join(", ")})
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="none" disabled>
                      No available teachers
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
            </div>
          )}

          {selectedTeacher && (
            <div className="space-y-2 animate-in fade-in slide-in-from-top-2">
              <Label>Subjects for this Class (comma-separated)</Label>
              <Input
                value={subjects}
                onChange={(e) => onSubjectsChange(e.target.value)}
                placeholder="e.g. Advanced Java, Project Management"
              />
              <p className="text-xs text-muted-foreground">
                Overrides general subjects for this class only.
              </p>
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm} disabled={!selectedTeacher}>
            Add
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddStudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  className: string;
  existingStudentIds: string[];
  students: StudentProfile[];
  selectedStudentId: string;
  name: string;
  rollNo: string;
  email: string;
  selectedDept: string;
  onSelectedStudentIdChange: (value: string) => void;
  onNameChange: (value: string) => void;
  onRollNoChange: (value: string) => void;
  onEmailChange: (value: string) => void;
  onDeptChange: (value: string) => void;
  onConfirm: () => void;
}

export function AddStudentDialog({
  open,
  onOpenChange,
  className,
  existingStudentIds,
  students,
  selectedStudentId,
  name,
  rollNo,
  email,
  selectedDept,
  onSelectedStudentIdChange,
  onNameChange,
  onRollNoChange,
  onEmailChange,
  onDeptChange,
  onConfirm,
}: AddStudentDialogProps) {
  // Filter students not already in this class
  const availableStudents = students.filter(
    (s) => !existingStudentIds.includes(s.id),
  );

  // Group available students by department
  const departments = [...new Set(availableStudents.map((s) => s.department))];

  // Check if we have data to submit
  const canSubmit = selectedStudentId || (name && rollNo);

  const handleSubmit = () => {
    if (canSubmit) {
      onConfirm();
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add Student to {className}</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Select Existing Student">
            <Select
              value={selectedStudentId}
              onValueChange={(val) => {
                const student = availableStudents.find((s) => s.id === val);
                if (student) {
                  onSelectedStudentIdChange(student.id);
                  onNameChange(student.name);
                  onRollNoChange(student.rollNo);
                  onEmailChange(student.email);
                  onDeptChange(student.department);
                }
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Choose a student to add" />
              </SelectTrigger>
              <SelectContent>
                {availableStudents.length > 0 ? (
                  availableStudents.map((s) => (
                    <SelectItem key={s.id} value={s.id}>
                      {s.name} ({s.rollNo}) - {s.department}
                    </SelectItem>
                  ))
                ) : (
                  <SelectItem value="none" disabled>
                    No available students
                  </SelectItem>
                )}
              </SelectContent>
            </Select>
          </Field>

          <div className="relative flex items-center justify-center">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <span className="relative z-10 bg-background px-2 text-xs text-muted-foreground">
              Or create new student
            </span>
          </div>

          <Field label="Student Name">
            <Input
              value={name}
              onChange={(e) => {
                onNameChange(e.target.value);
                // Clear selected student when typing new name
                if (e.target.value) {
                  onSelectedStudentIdChange("");
                }
              }}
              placeholder="Full name"
            />
          </Field>

          <Field label="Roll Number">
            <Input
              value={rollNo}
              onChange={(e) => {
                onRollNoChange(e.target.value);
                // Clear selected student when typing new roll number
                if (e.target.value) {
                  onSelectedStudentIdChange("");
                }
              }}
              placeholder="e.g., BCA401"
            />
          </Field>

          <Field label="Email (optional)">
            <Input
              type="email"
              value={email}
              onChange={(e) => onEmailChange(e.target.value)}
              placeholder="student@college.edu"
            />
          </Field>

          <Field label="Department">
            <Select value={selectedDept} onValueChange={onDeptChange}>
              <SelectTrigger>
                <SelectValue placeholder="Select department" />
              </SelectTrigger>
              <SelectContent>
                {departments.map((dept) => (
                  <SelectItem key={dept} value={dept}>
                    {dept}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!canSubmit}>
            Add Student
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface EditStudentDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  student: StudentProfile | null;
  onStudentChange: (student: StudentProfile | null) => void;
  onConfirm: () => void;
}

export function EditStudentDialog({
  open,
  onOpenChange,
  student,
  onStudentChange,
  onConfirm,
}: EditStudentDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => !isOpen && onStudentChange(null)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Student Details</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Name">
            <Input
              value={student?.name || ""}
              onChange={(e) =>
                onStudentChange(
                  student ? { ...student, name: e.target.value } : null,
                )
              }
            />
          </Field>
          <Field label="Roll No">
            <Input
              value={student?.rollNo || ""}
              onChange={(e) =>
                onStudentChange(
                  student ? { ...student, rollNo: e.target.value } : null,
                )
              }
            />
          </Field>
          <Field label="Email">
            <Input
              value={student?.email || ""}
              onChange={(e) =>
                onStudentChange(
                  student ? { ...student, email: e.target.value } : null,
                )
              }
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onStudentChange(null)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface SemesterSettingsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  semesterName: string;
  dateRange: DateRange | undefined;
  onSemesterNameChange: (value: string) => void;
  onDateRangeChange: (range: DateRange | undefined) => void;
  onConfirm: () => void;
}

export function SemesterSettingsDialog({
  open,
  onOpenChange,
  semesterName,
  dateRange,
  onSemesterNameChange,
  onDateRangeChange,
  onConfirm,
}: SemesterSettingsDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex flex-col max-h-[90dvh] w-full max-w-2xl p-0 gap-0">
        {/* Header */}
        <DialogHeader className="px-6 pt-6 pb-2 shrink-0">
          <DialogTitle>Semester Settings</DialogTitle>
          <p className="text-sm text-muted-foreground">
            Configure semester details and duration.
          </p>
        </DialogHeader>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {/* Semester Name */}
          <Field label="Semester Name">
            <Input
              value={semesterName}
              onChange={(e) => onSemesterNameChange(e.target.value)}
              placeholder="e.g. Semester 4"
            />
          </Field>

          {/* Date range display */}
          <Field label="Duration">
            <div className="grid grid-cols-2 gap-2">
              <div className="rounded-md border bg-muted/30 p-2 text-center">
                <p className="text-xs text-muted-foreground mb-0.5">Start Date</p>
                <p className="text-sm font-medium">
                  {dateRange?.from
                    ? format(dateRange.from, "MMM d, yyyy")
                    : "Select date"}
                </p>
              </div>
              <div className="rounded-md border bg-muted/30 p-2 text-center">
                <p className="text-xs text-muted-foreground mb-0.5">End Date</p>
                <p className="text-sm font-medium">
                  {dateRange?.to
                    ? format(dateRange.to, "MMM d, yyyy")
                    : "Select date"}
                </p>
              </div>
            </div>
          </Field>

          {/* Calendar */}
          <div className="rounded-md border overflow-x-auto">
            <Calendar
              mode="range"
              selected={dateRange}
              onSelect={onDateRangeChange}
              numberOfMonths={2}
              className="w-full"
            />
          </div>
        </div>

        {/* Sticky footer */}
        <DialogFooter className="px-6 py-4 border-t shrink-0">
          <Button variant="ghost" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Save Settings</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface GraduateClassDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  value: string;
  onValueChange: (value: string) => void;
  onConfirm: () => void;
}

export function GraduateClassDialog({
  open,
  onOpenChange,
  value,
  onValueChange,
  onConfirm,
}: GraduateClassDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Graduate / End Class Year</DialogTitle>
          <p className="text-sm text-muted-foreground">
            This will rename the class to indicate it has graduated or the year
            has ended.
          </p>
        </DialogHeader>
        <div className="space-y-4 py-4">
          <Field label="Archive Name">
            <Input
              value={value}
              onChange={(e) => onValueChange(e.target.value)}
              placeholder="e.g. BCA 2022-2025 Batch"
            />
          </Field>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button variant="destructive" onClick={onConfirm}>
            Confirm Graduation
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

// ─── Timetable & exams dialogs ───────────────────────────────────────────

interface EditSlotDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  editingSlot: { day: string; period: number } | null;
  slotSubject: string;
  slotTeacher: string;
  slotRoom: string;
  slotStartTime: string;
  slotEndTime: string;
  teachers: Teacher[];
  teacherSubjects: string[];
  onSubjectChange: (value: string) => void;
  onTeacherChange: (value: string) => void;
  onRoomChange: (value: string) => void;
  onStartTimeChange: (value: string) => void;
  onEndTimeChange: (value: string) => void;
  onMarkAsFree: () => void;
  onSaveForDay: () => void;
  onSaveForSemester: () => void;
}

export function EditSlotDialog({
  open,
  onOpenChange,
  editingSlot,
  slotSubject,
  slotTeacher,
  slotRoom,
  slotStartTime,
  slotEndTime,
  teachers,
  teacherSubjects,
  onSubjectChange,
  onTeacherChange,
  onRoomChange,
  onStartTimeChange,
  onEndTimeChange,
  onMarkAsFree,
  onSaveForDay,
  onSaveForSemester,
}: EditSlotDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px] w-[calc(100%-2rem)] max-w-[calc(100%-2rem)] overflow-hidden">
        <DialogHeader className="pr-8">
          <DialogTitle className="text-base">
            Edit Slot: {editingSlot?.day} - Period {editingSlot?.period}
          </DialogTitle>
        </DialogHeader>
        <div className="grid gap-3 py-2 overflow-y-auto max-h-[60vh]">
          <div className="grid gap-1.5">
            <Label className="text-sm">Teacher</Label>
            <Select value={slotTeacher} onValueChange={onTeacherChange}>
              <SelectTrigger className="w-full text-sm">
                <SelectValue placeholder="Select Teacher" />
              </SelectTrigger>
              <SelectContent className="max-h-[200px]">
                {teachers.map((t) => (
                  <SelectItem key={t.id} value={t.id} className="text-sm">
                    {t.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label className="text-sm">Subject</Label>
            {teacherSubjects.length > 1 ? (
              <Select value={slotSubject} onValueChange={onSubjectChange}>
                <SelectTrigger className="w-full text-sm">
                  <SelectValue placeholder="Select a subject" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]">
                  {teacherSubjects.map((sub) => (
                    <SelectItem key={sub} value={sub} className="text-sm">
                      {sub}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Input
                value={slotSubject}
                onChange={(e) => onSubjectChange(e.target.value)}
                placeholder="Subject Name"
                disabled={teacherSubjects.length === 1 && !!slotTeacher}
                className="w-full text-sm h-9"
              />
            )}
          </div>
          <div className="grid gap-1.5">
            <Label className="text-sm">Room</Label>
            <Input
              value={slotRoom}
              onChange={(e) => onRoomChange(e.target.value)}
              placeholder="Room No."
              className="w-full text-sm h-9"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-1.5">
              <Label className="text-sm">Start Time</Label>
              <div className="relative">
                <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  type="time"
                  className="pl-8 w-full text-sm h-9"
                  value={slotStartTime}
                  onChange={(e) => onStartTimeChange(e.target.value)}
                />
              </div>
            </div>
            <div className="grid gap-1.5">
              <Label className="text-sm">End Time</Label>
              <div className="relative">
                <Clock className="absolute left-2 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground pointer-events-none" />
                <Input
                  type="time"
                  className="pl-8 w-full text-sm h-9"
                  value={slotEndTime}
                  onChange={(e) => onEndTimeChange(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
        <DialogFooter className="flex flex-col-reverse sm:flex-row gap-2 sm:justify-between mt-2">
          <Button
            type="button"
            variant="destructive"
            onClick={onMarkAsFree}
            size="sm"
            className="w-full sm:w-auto"
          >
            Mark as Free
          </Button>
          <div className="flex gap-2 w-full sm:w-auto">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              size="sm"
              className="flex-1 sm:flex-initial"
            >
              Cancel
            </Button>
            <Button
              onClick={onSaveForDay}
              variant="secondary"
              size="sm"
              className="flex-1 sm:flex-initial"
            >
              Today
            </Button>
            <Button
              onClick={onSaveForSemester}
              size="sm"
              className="flex-1 sm:flex-initial"
            >
              Semester
            </Button>
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface AddExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  examName: string;
  examHall: string;
  examStart: string;
  examEnd: string;
  onExamNameChange: (value: string) => void;
  onExamHallChange: (value: string) => void;
  onExamStartChange: (value: string) => void;
  onExamEndChange: (value: string) => void;
  onConfirm: () => void;
}

export function AddExamDialog({
  open,
  onOpenChange,
  examName,
  examHall,
  examStart,
  examEnd,
  onExamNameChange,
  onExamHallChange,
  onExamStartChange,
  onExamEndChange,
  onConfirm,
}: AddExamDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Schedule New Exam</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Field label="Exam Name">
            <Input
              placeholder="e.g. Mid-term Mathematics"
              value={examName}
              onChange={(e) => onExamNameChange(e.target.value)}
            />
          </Field>
          <Field label="Building / Hall No.">
            <Input
              placeholder="e.g. Block A - 301"
              value={examHall}
              onChange={(e) => onExamHallChange(e.target.value)}
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Time">
              <Input
                type="time"
                value={examStart}
                onChange={(e) => onExamStartChange(e.target.value)}
              />
            </Field>
            <Field label="End Time">
              <Input
                type="time"
                value={examEnd}
                onChange={(e) => onExamEndChange(e.target.value)}
              />
            </Field>
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={onConfirm}>Add Exam</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

interface Exam {
  id: string;
  name: string;
  hall: string;
  startTime: string;
  endTime: string;
}

interface EditExamDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  exam: Exam | null;
  onExamChange: (exam: Exam | null) => void;
  onDelete: () => void;
  onConfirm: () => void;
}

export function EditExamDialog({
  open,
  onOpenChange,
  exam,
  onExamChange,
  onDelete,
  onConfirm,
}: EditExamDialogProps) {
  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => !isOpen && onExamChange(null)}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Exam Details</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Field label="Exam Name">
            <Input
              value={exam?.name || ""}
              onChange={(e) =>
                onExamChange(exam ? { ...exam, name: e.target.value } : null)
              }
            />
          </Field>
          <Field label="Building / Hall No">
            <Input
              value={exam?.hall || ""}
              onChange={(e) =>
                onExamChange(exam ? { ...exam, hall: e.target.value } : null)
              }
            />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Start Time">
              <div className="relative">
                <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="time"
                  className="pl-9"
                  value={exam?.startTime || ""}
                  onChange={(e) =>
                    onExamChange(
                      exam ? { ...exam, startTime: e.target.value } : null,
                    )
                  }
                />
              </div>
            </Field>
            <Field label="End Time">
              <div className="relative">
                <Clock className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground pointer-events-none" />
                <Input
                  type="time"
                  className="pl-9"
                  value={exam?.endTime || ""}
                  onChange={(e) =>
                    onExamChange(
                      exam ? { ...exam, endTime: e.target.value } : null,
                    )
                  }
                />
              </div>
            </Field>
          </div>
        </div>
        <DialogFooter className="gap-2 sm:gap-0">
          <Button variant="destructive" onClick={onDelete}>
            Delete Exam
          </Button>
          <Button onClick={onConfirm}>Save Changes</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
