import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import { ROLES } from './utils/constants';

import HomePage from './pages/public/HomePage';
import LoginPage from './pages/public/LoginPage';
import RegisterPage from './pages/public/RegisterPage';
import NotFoundPage from './pages/public/NotFoundPage';

import BookPujaPage from './pages/customer/BookPujaPage';
import MyBookingsPage from './pages/customer/MyBookingsPage';

import PanditProfilePage from './pages/pandit/PanditProfilePage';
import PanditBookingsPage from './pages/pandit/PanditBookingsPage';

import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminBookingsPage from './pages/admin/AdminBookingsPage';
import AdminPanditsPage from './pages/admin/AdminPanditsPage';
import AdminPujasPage from './pages/admin/AdminPujasPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminLocationsPage from './pages/admin/AdminLocationsPage';

function UnknownRoute() {
  const { user } = useAuth();
  return user ? <NotFoundPage /> : <Navigate to="/" replace />;
}

/**
 * Saare routes ek jagah.
 * Public: Home, Login, Register
 * Customer: /book/:pujaId, /my-bookings
 * Pandit:   /pandit/profile, /pandit/bookings
 * Admin:    /admin, /admin/bookings, /admin/pandits, /admin/users, /admin/locations, /admin/pujas
 */
export default function App() {
  return (
    <>
      <Navbar />
      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route element={<ProtectedRoute roles={[ROLES.CUSTOMER]} />}>
            <Route path="/book/:pujaId" element={<BookPujaPage />} />
            <Route path="/my-bookings" element={<MyBookingsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.PANDIT]} />}>
            <Route path="/pandit" element={<Navigate to="/pandit/bookings" replace />} />
            <Route path="/pandit/profile" element={<PanditProfilePage />} />
            <Route path="/pandit/bookings" element={<PanditBookingsPage />} />
          </Route>

          <Route element={<ProtectedRoute roles={[ROLES.ADMIN]} />}>
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/bookings" element={<AdminBookingsPage />} />
            <Route path="/admin/pandits" element={<AdminPanditsPage />} />
            <Route path="/admin/pujas" element={<AdminPujasPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/locations" element={<AdminLocationsPage />} />
          </Route>

          <Route path="*" element={<UnknownRoute />} />
        </Routes>
      </main>
      <Footer />
    </>
  );
}
