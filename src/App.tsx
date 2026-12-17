import { Toaster } from "@/components/ui/sonner";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "@/contexts/AuthContext";
import { SEO } from "@/components/SEO";
import LoginPage from "@/pages/LoginPage";
import HomePage from "@/pages/HomePage";
import DepartmentsPage from "@/pages/DepartmentsPage";
import NotFound from "./pages/NotFound";
import { Navbar, BottomNav } from "@/components/Navigation";
import TimetablePage from "@/pages/TimetablePage";
import UsersPage from "@/pages/UsersPage";
import ClassesPage from "@/pages/ClassesPage";
import ProfilePage from "@/pages/ProfilePage";

function AppRoutes() {
  const { user } = useAuth();

  if (!user) return <LoginPage />;

  return (
    <>
      <Navbar />
      <BottomNav />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/home" element={<HomePage />} />
        <Route path="/departments" element={<DepartmentsPage />} />
        <Route path="/users" element={<UsersPage />} />
        <Route path="/classes" element={<ClassesPage />} />
        <Route path="/timetable" element={<TimetablePage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  );
}

const App = () => (
  <AuthProvider>
    <SEO />
    <Toaster />
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  </AuthProvider>
);

export default App;
