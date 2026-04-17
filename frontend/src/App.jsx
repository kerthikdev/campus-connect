import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import WebLayout from './components/Layout/WebLayout';
import { Toast } from './components/UI';

// Auth pages
import Splash from './pages/auth/Splash';
import RoleSelection from './pages/auth/RoleSelection';
import Login from './pages/auth/Login';
import SignUp from './pages/auth/SignUp';

// Student pages
import StudentHome from './pages/student/Home';
import StudentAttendance from './pages/student/Attendance';
import StudentAssignments from './pages/student/Assignments';
import StudentAnnouncements from './pages/student/Announcements';
import StudentBooks from './pages/student/Books';
import StudentProfile from './pages/student/Profile';

// Faculty pages
import FacultyHome from './pages/faculty/Home';
import FacultyAttendance from './pages/faculty/Attendance';
import FacultyAssignments from './pages/faculty/Assignments';
import FacultyMaterials from './pages/faculty/Materials';
import FacultyProfile from './pages/faculty/Profile';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminDepartments from './pages/admin/Departments';
import AdminFacultyPulse from './pages/admin/FacultyPulse';
import AdminFacultyManage from './pages/admin/FacultyManage';
import AdminStudents from './pages/admin/Students';
import AdminCourses from './pages/admin/Courses';
import AdminAttendance from './pages/admin/Attendance';
import AdminReports from './pages/admin/Reports';
import AdminSettings from './pages/admin/Settings';

function ProtectedRoute({ children, allowedRole }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/" replace />;
  if (allowedRole && user.role !== allowedRole) {
    const dest = { student: '/student', faculty: '/faculty', admin: '/admin' }[user.role] || '/';
    return <Navigate to={dest} replace />;
  }
  return children;
}

const AUTH_PATHS = ['/', '/roles', '/login', '/signup'];

function AppShell() {
  const { user } = useAuth();
  const loc = useLocation();
  const isAuth = AUTH_PATHS.includes(loc.pathname);

  // Auth pages render without sidebar
  const authRoutes = (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/roles" element={<RoleSelection />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<SignUp />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );

  // Dashboard routes wrapped in WebLayout
  const dashboardRoutes = (
    <WebLayout>
      <Routes>
        {/* Student */}
        <Route path="/student" element={<ProtectedRoute allowedRole="student"><StudentHome /></ProtectedRoute>} />
        <Route path="/student/attendance" element={<ProtectedRoute allowedRole="student"><StudentAttendance /></ProtectedRoute>} />
        <Route path="/student/assignments" element={<ProtectedRoute allowedRole="student"><StudentAssignments /></ProtectedRoute>} />
        <Route path="/student/announcements" element={<ProtectedRoute allowedRole="student"><StudentAnnouncements /></ProtectedRoute>} />
        <Route path="/student/books" element={<ProtectedRoute allowedRole="student"><StudentBooks /></ProtectedRoute>} />
        <Route path="/student/profile" element={<ProtectedRoute allowedRole="student"><StudentProfile /></ProtectedRoute>} />

        {/* Faculty */}
        <Route path="/faculty" element={<ProtectedRoute allowedRole="faculty"><FacultyHome /></ProtectedRoute>} />
        <Route path="/faculty/attendance" element={<ProtectedRoute allowedRole="faculty"><FacultyAttendance /></ProtectedRoute>} />
        <Route path="/faculty/assignments" element={<ProtectedRoute allowedRole="faculty"><FacultyAssignments /></ProtectedRoute>} />
        <Route path="/faculty/materials" element={<ProtectedRoute allowedRole="faculty"><FacultyMaterials /></ProtectedRoute>} />
        <Route path="/faculty/profile" element={<ProtectedRoute allowedRole="faculty"><FacultyProfile /></ProtectedRoute>} />

        {/* Admin */}
        <Route path="/admin" element={<ProtectedRoute allowedRole="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/admin/students" element={<ProtectedRoute allowedRole="admin"><AdminStudents /></ProtectedRoute>} />
        <Route path="/admin/faculty-manage" element={<ProtectedRoute allowedRole="admin"><AdminFacultyManage /></ProtectedRoute>} />
        <Route path="/admin/courses" element={<ProtectedRoute allowedRole="admin"><AdminCourses /></ProtectedRoute>} />
        <Route path="/admin/departments" element={<ProtectedRoute allowedRole="admin"><AdminDepartments /></ProtectedRoute>} />
        <Route path="/admin/faculty-pulse" element={<ProtectedRoute allowedRole="admin"><AdminFacultyPulse /></ProtectedRoute>} />
        <Route path="/admin/attendance" element={<ProtectedRoute allowedRole="admin"><AdminAttendance /></ProtectedRoute>} />
        <Route path="/admin/reports" element={<ProtectedRoute allowedRole="admin"><AdminReports /></ProtectedRoute>} />
        <Route path="/admin/settings" element={<ProtectedRoute allowedRole="admin"><AdminSettings /></ProtectedRoute>} />

        <Route path="*" element={<Navigate to={user ? `/${user.role}` : '/'} replace />} />
      </Routes>
    </WebLayout>
  );

  return (
    <>
      <Toast />
      {isAuth ? authRoutes : dashboardRoutes}
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
}
