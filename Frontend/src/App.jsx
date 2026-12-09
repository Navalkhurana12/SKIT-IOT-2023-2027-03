
import { useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Routes, Route, Navigate } from "react-router-dom";

// Pages
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import VerifyOTP from "./pages/VerifyOtp";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";

// Student Components
import BrowseComponents from "./components/student/BrowseComponents";
import Cart from "./components/student/Cart";

// Home Components
import Navbar from "./components/home/Navbar";
import Hero from "./components/home/HeroSection";
import FeatureCards from "./components/home/FeatureCards";
import Overview from "./components/home/Overview";
import IotLab from "./components/home/IotLabSection";
import AboutSection from "./components/home/AboutSection";
import Footer from "./components/home/Footer";

// Services and Redux
import api from "./services/api";
import {
  setCredentials,
  logoutUser,
} from "./features/auth/authSlice";
import Inventory from "./components/home/InventorySection";

// ================= HOME PAGE =================

function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <FeatureCards />
        <Overview />
        <Inventory/>
        <IotLab />
        <AboutSection />
      </main>
      <Footer />
    </>
  );
}

// ================= APP =================

function App() {
  const dispatch = useDispatch();
  const { user, loading } = useSelector((state) => state.auth);

  // Restore logged-in user after page refresh
  useEffect(() => {
    const restoreSession = async () => {
      try {
        const response = await api.get("/auth/me");

        const loggedInUser =
          response.data?.user ||
          response.data?.data?.user ||
          response.data;

        if (
          loggedInUser &&
          ["admin", "user"].includes(loggedInUser.role)
        ) {
          dispatch(setCredentials(loggedInUser));
        } else {
          dispatch(logoutUser());
        }
      } catch (error) {
        console.log(
          "Session restoration:",
          error.response?.data?.message || error.message
        );

        dispatch(logoutUser());
      }
    };

    restoreSession();
  }, [dispatch]);

  return (
    <Routes>

      {/* Public Home Page */}
      <Route path="/" element={<HomePage />} />

      {/* Login */}
      <Route
        path="/login"
        element={
          loading ? (
            <div className="flex min-h-screen items-center justify-center">
              Checking session...
            </div>
          ) : user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Login />
          )
        }
      />

      {/* Signup */}
      <Route
        path="/signup"
        element={
          loading ? (
            <div className="flex min-h-screen items-center justify-center">
              Checking session...
            </div>
          ) : user ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <Signup />
          )
        }
      />

      {/* OTP Verification */}
      <Route
        path="/verify-otp"
        element={<VerifyOTP />}
      />

      {/* Role Based Dashboard */}
      <Route
        path="/dashboard"
        element={
          loading ? (
            <div className="flex min-h-screen items-center justify-center">
              <div className="text-center">
                <div className="mx-auto mb-3 h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
                <p className="text-slate-600">
                  Checking authentication...
                </p>
              </div>
            </div>
          ) : user?.role === "admin" ? (
            <AdminDashboard />
          ) : user?.role === "user" ? (
            <StudentDashboard />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Student Browse Components */}
      <Route
        path="/student/browse-components"
        element={
          loading ? (
            <div>Checking authentication...</div>
          ) : user?.role === "user" ? (
            <BrowseComponents />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Student Cart */}
      <Route
        path="/student/cart"
        element={
          loading ? (
            <div>Checking authentication...</div>
          ) : user?.role === "user" ? (
            <Cart />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />

      {/* Unknown URL */}
      <Route
        path="*"
        element={<Navigate to="/" replace />}
      />

    </Routes>
  );
}

export default App;
