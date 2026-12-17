// Data model types and the mock data the app runs on.

export type UserRole =
  | "super_admin"
  | "hod"
  | "class_head"
  | "teacher"
  | "student";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  department?: string;
  class?: string;
  avatar?: string;
}

export interface TimetableSlot {
  period: number;
  subject: string;
  teacher: string;
  room: string;
  startTime?: string;
  endTime?: string;
}

export interface DepartmentStats {
  name: string;
  totalStudents: number;
  totalTeachers: number;
  avgAttendance: number;
}

export interface Teacher {
  id: string;
  name: string;
  email: string;
  department: string;
  subjects: string[];
  isHod?: boolean;
  isClassHead?: string; // class name if class head
}

export interface ClassInfo {
  id: string;
  name: string;
  department: string;
  classHead?: string; // teacher id
  teacherIds: string[];
  studentIds: string[];
  isArchived?: boolean;
  semester?: string;
  semesterStart?: string;
  semesterEnd?: string;
}

export interface StudentProfile {
  id: string;
  name: string;
  rollNo: string;
  email: string;
  department: string;
  class: string;
  attendance: number;
  phone?: string;
  guardian?: string;
}

// ─── Mock data ───────────────────────────────────────────────────────────

export const MOCK_USERS: Record<UserRole, User> = {
  super_admin: { id: '1', name: 'Dr. Rajesh Kumar', email: 'admin@college.edu', role: 'super_admin' },
  hod: { id: '2', name: 'Prof. Anitha Menon', email: 'anitha@college.edu', role: 'hod', department: 'BCA' },
  class_head: { id: '3', name: 'Mr. Suresh Nair', email: 'suresh@college.edu', role: 'class_head', department: 'BCA', class: 'BCA S4' },
  teacher: { id: '4', name: 'Ms. Priya Sharma', email: 'priya@college.edu', role: 'teacher', department: 'BCA' },
  student: { id: '5', name: 'Aromal V', email: 'aromal@college.edu', role: 'student', department: 'BCA', class: 'BCA S4' },
};

export const DEPARTMENTS: DepartmentStats[] = [
  { name: 'BCA', totalStudents: 180, totalTeachers: 12, avgAttendance: 82 },
  { name: 'BBA', totalStudents: 150, totalTeachers: 10, avgAttendance: 78 },
  { name: 'B.Com', totalStudents: 200, totalTeachers: 14, avgAttendance: 85 },
  { name: 'BA English', totalStudents: 120, totalTeachers: 8, avgAttendance: 76 },
  { name: 'BSc CS', totalStudents: 160, totalTeachers: 11, avgAttendance: 80 },
];

export const ALL_TEACHERS: Teacher[] = [
  { id: 't1', name: 'Prof. Anitha Menon', email: 'anitha@college.edu', department: 'BCA', subjects: ['DBMS', 'Software Engineering'], isHod: true },
  { id: 't2', name: 'Ms. Priya Sharma', email: 'priya@college.edu', department: 'BCA', subjects: ['Data Structures', 'C Programming'] },
  { id: 't3', name: 'Mr. Suresh Nair', email: 'suresh@college.edu', department: 'BCA', subjects: ['DBMS', 'Python'], isClassHead: 'BCA S4' },
  { id: 't4', name: 'Ms. Divya R', email: 'divya@college.edu', department: 'BCA', subjects: ['Web Tech', 'JavaScript'] },
  { id: 't5', name: 'Dr. Anil K', email: 'anil@college.edu', department: 'BCA', subjects: ['Mathematics', 'Statistics'] },
  { id: 't6', name: 'Ms. Lekha M', email: 'lekha@college.edu', department: 'BCA', subjects: ['English', 'Communication'] },
  { id: 't7', name: 'Dr. Ramesh B', email: 'ramesh@college.edu', department: 'BBA', subjects: ['Marketing', 'Management'], isHod: true },
  { id: 't8', name: 'Ms. Sneha P', email: 'sneha@college.edu', department: 'BBA', subjects: ['Accounting', 'Finance'] },
  { id: 't9', name: 'Mr. Vijay T', email: 'vijay@college.edu', department: 'BBA', subjects: ['Economics', 'Business Law'] },
  { id: 't10', name: 'Dr. Kavitha S', email: 'kavitha@college.edu', department: 'B.Com', subjects: ['Accountancy', 'Taxation'], isHod: true },
  { id: 't11', name: 'Mr. Arjun D', email: 'arjun@college.edu', department: 'B.Com', subjects: ['Commerce', 'Banking'] },
  { id: 't12', name: 'Dr. Meera K', email: 'meera@college.edu', department: 'BA English', subjects: ['Literature', 'Linguistics'], isHod: true },
  { id: 't13', name: 'Ms. Ranjini V', email: 'ranjini@college.edu', department: 'BA English', subjects: ['Poetry', 'Drama'] },
  { id: 't14', name: 'Dr. Sanjay M', email: 'sanjay@college.edu', department: 'BSc CS', subjects: ['Algorithms', 'OS'], isHod: true },
  { id: 't15', name: 'Ms. Nithya R', email: 'nithya@college.edu', department: 'BSc CS', subjects: ['Networking', 'Cyber Security'] },
];

export const ALL_CLASSES: ClassInfo[] = [
  { id: 'c1', name: 'BCA S1', department: 'BCA', classHead: 't6', teacherIds: ['t2', 't5', 't6'], studentIds: ['s11', 's12', 's13', 's14', 's15'] },
  { id: 'c2', name: 'BCA S2', department: 'BCA', classHead: 't4', teacherIds: ['t2', 't4', 't5'], studentIds: ['s16', 's17', 's18', 's19', 's20'] },
  { id: 'c3', name: 'BCA S3', department: 'BCA', classHead: 't2', teacherIds: ['t2', 't3', 't5', 't6'], studentIds: ['s21', 's22', 's23'] },
  { id: 'c4', name: 'BCA S4', department: 'BCA', classHead: 't3', teacherIds: ['t2', 't3', 't4', 't5', 't6'], studentIds: ['s1', 's2', 's3', 's4', 's5', 's6', 's7', 's8', 's9', 's10'] },
  { id: 'c5', name: 'BBA S1', department: 'BBA', classHead: 't8', teacherIds: ['t8', 't9'], studentIds: ['s24', 's25', 's26'] },
  { id: 'c6', name: 'BBA S2', department: 'BBA', classHead: 't9', teacherIds: ['t7', 't8', 't9'], studentIds: ['s27', 's28'] },
  { id: 'c7', name: 'B.Com S1', department: 'B.Com', classHead: 't11', teacherIds: ['t10', 't11'], studentIds: ['s29', 's30', 's31'] },
  { id: 'c8', name: 'BA English S1', department: 'BA English', classHead: 't13', teacherIds: ['t12', 't13'], studentIds: ['s32', 's33'] },
  { id: 'c9', name: 'BSc CS S1', department: 'BSc CS', classHead: 't15', teacherIds: ['t14', 't15'], studentIds: ['s34', 's35', 's36'] },
];

export const ALL_STUDENTS: StudentProfile[] = [
  { id: 's1', name: 'Aromal V', rollNo: 'BCA401', email: 'aromal@college.edu', department: 'BCA', class: 'BCA S4', attendance: 88, phone: '9876543210', guardian: 'Vijayan K' },
  { id: 's2', name: 'Athira R', rollNo: 'BCA402', email: 'athira@college.edu', department: 'BCA', class: 'BCA S4', attendance: 92, phone: '9876543211', guardian: 'Rajan P' },
  { id: 's3', name: 'Deepak M', rollNo: 'BCA403', email: 'deepak@college.edu', department: 'BCA', class: 'BCA S4', attendance: 71, phone: '9876543212', guardian: 'Mohan K' },
  { id: 's4', name: 'Fathima N', rollNo: 'BCA404', email: 'fathima@college.edu', department: 'BCA', class: 'BCA S4', attendance: 95, phone: '9876543213', guardian: 'Nasir A' },
  { id: 's5', name: 'Gopika S', rollNo: 'BCA405', email: 'gopika@college.edu', department: 'BCA', class: 'BCA S4', attendance: 68, phone: '9876543214', guardian: 'Suresh M' },
  { id: 's6', name: 'Hari K', rollNo: 'BCA406', email: 'hari@college.edu', department: 'BCA', class: 'BCA S4', attendance: 85, phone: '9876543215', guardian: 'Krishna B' },
  { id: 's7', name: 'Ishaan P', rollNo: 'BCA407', email: 'ishaan@college.edu', department: 'BCA', class: 'BCA S4', attendance: 79, phone: '9876543216', guardian: 'Pradeep R' },
  { id: 's8', name: 'Jasmine T', rollNo: 'BCA408', email: 'jasmine@college.edu', department: 'BCA', class: 'BCA S4', attendance: 91, phone: '9876543217', guardian: 'Thomas V' },
  { id: 's9', name: 'Kiran B', rollNo: 'BCA409', email: 'kiran@college.edu', department: 'BCA', class: 'BCA S4', attendance: 74, phone: '9876543218', guardian: 'Biju S' },
  { id: 's10', name: 'Lakshmi D', rollNo: 'BCA410', email: 'lakshmi@college.edu', department: 'BCA', class: 'BCA S4', attendance: 88, phone: '9876543219', guardian: 'Dinesh K' },
  { id: 's11', name: 'Meera S', rollNo: 'BCA101', email: 'meera@college.edu', department: 'BCA', class: 'BCA S1', attendance: 90 },
  { id: 's12', name: 'Nandana R', rollNo: 'BCA102', email: 'nandana@college.edu', department: 'BCA', class: 'BCA S1', attendance: 85 },
  { id: 's13', name: 'Omal T', rollNo: 'BCA103', email: 'omal@college.edu', department: 'BCA', class: 'BCA S1', attendance: 77 },
  { id: 's14', name: 'Pranav K', rollNo: 'BCA104', email: 'pranav@college.edu', department: 'BCA', class: 'BCA S1', attendance: 92 },
  { id: 's15', name: 'Reshma B', rollNo: 'BCA105', email: 'reshma@college.edu', department: 'BCA', class: 'BCA S1', attendance: 81 },
  { id: 's16', name: 'Sandeep V', rollNo: 'BCA201', email: 'sandeep@college.edu', department: 'BCA', class: 'BCA S2', attendance: 88 },
  { id: 's17', name: 'Tina M', rollNo: 'BCA202', email: 'tina@college.edu', department: 'BCA', class: 'BCA S2', attendance: 93 },
  { id: 's18', name: 'Unni K', rollNo: 'BCA203', email: 'unni@college.edu', department: 'BCA', class: 'BCA S2', attendance: 70 },
  { id: 's19', name: 'Vysakh R', rollNo: 'BCA204', email: 'vysakh@college.edu', department: 'BCA', class: 'BCA S2', attendance: 84 },
  { id: 's20', name: 'Wafa N', rollNo: 'BCA205', email: 'wafa@college.edu', department: 'BCA', class: 'BCA S2', attendance: 89 },
  { id: 's21', name: 'Akash J', rollNo: 'BCA301', email: 'akash@college.edu', department: 'BCA', class: 'BCA S3', attendance: 82 },
  { id: 's22', name: 'Bhavya L', rollNo: 'BCA302', email: 'bhavya@college.edu', department: 'BCA', class: 'BCA S3', attendance: 91 },
  { id: 's23', name: 'Chirag D', rollNo: 'BCA303', email: 'chirag@college.edu', department: 'BCA', class: 'BCA S3', attendance: 75 },
  { id: 's24', name: 'Devika S', rollNo: 'BBA101', email: 'devika@college.edu', department: 'BBA', class: 'BBA S1', attendance: 87 },
  { id: 's25', name: 'Eshan M', rollNo: 'BBA102', email: 'eshan@college.edu', department: 'BBA', class: 'BBA S1', attendance: 79 },
  { id: 's26', name: 'Faisal R', rollNo: 'BBA103', email: 'faisal@college.edu', department: 'BBA', class: 'BBA S1', attendance: 83 },
  { id: 's27', name: 'Gayathri P', rollNo: 'BBA201', email: 'gayathri@college.edu', department: 'BBA', class: 'BBA S2', attendance: 91 },
  { id: 's28', name: 'Harikrishnan V', rollNo: 'BBA202', email: 'harikrishnan@college.edu', department: 'BBA', class: 'BBA S2', attendance: 76 },
  { id: 's29', name: 'Indira K', rollNo: 'BCOM101', email: 'indira@college.edu', department: 'B.Com', class: 'B.Com S1', attendance: 88 },
  { id: 's30', name: 'Jithesh R', rollNo: 'BCOM102', email: 'jithesh@college.edu', department: 'B.Com', class: 'B.Com S1', attendance: 82 },
  { id: 's31', name: 'Keerthi M', rollNo: 'BCOM103', email: 'keerthi@college.edu', department: 'B.Com', class: 'B.Com S1', attendance: 94 },
  { id: 's32', name: 'Latha S', rollNo: 'BAE101', email: 'latha@college.edu', department: 'BA English', class: 'BA English S1', attendance: 80 },
  { id: 's33', name: 'Manoj T', rollNo: 'BAE102', email: 'manoj@college.edu', department: 'BA English', class: 'BA English S1', attendance: 73 },
  { id: 's34', name: 'Naveen K', rollNo: 'BSC101', email: 'naveen@college.edu', department: 'BSc CS', class: 'BSc CS S1', attendance: 86 },
  { id: 's35', name: 'Oviya R', rollNo: 'BSC102', email: 'oviya@college.edu', department: 'BSc CS', class: 'BSc CS S1', attendance: 90 },
  { id: 's36', name: 'Parvathy D', rollNo: 'BSC103', email: 'parvathy@college.edu', department: 'BSc CS', class: 'BSc CS S1', attendance: 78 },
];
