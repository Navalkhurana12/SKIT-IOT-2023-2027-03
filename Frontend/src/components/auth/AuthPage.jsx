
import { useState } from "react";
import {
  ArrowLeft,
  Cpu,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  UserRound,
  IdCard,
} from "lucide-react";

import logo from "../../asset/logo.png";
import skitBackground from "../../asset/SKIT.jpeg";

const EMAIL_REGEX = /^b[a-zA-Z0-9._%+-]*@skit\.ac\.in$/;

const inputClass =
  "w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-100";

function AuthPage({ onBack }) {
  const [mode, setMode] = useState("login");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("error");

  const [form, setForm] = useState({
    name: "",
    userId: "",
    email: "",
    identifier: "",
    password: "",
    confirmPassword: "",
  });

  const isSignup = mode === "signup";

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: name === "email" ? value.toLowerCase().trimStart() : value,
    }));

    setMessage("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setMessage("");
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setMessage("");

    if (isSignup) {
      if (
        !form.name.trim() ||
        !form.userId.trim() ||
        !form.email.trim() ||
        !form.password ||
        !form.confirmPassword
      ) {
        setMessage("Please fill in all the required fields.");
        return;
      }

      if (!EMAIL_REGEX.test(form.email.trim())) {
        setMessage(
          "Use an email that starts with b and ends with @skit.ac.in."
        );
        return;
      }

      if (form.password.length < 6) {
        setMessage("Your password must contain at least 6 characters.");
        return;
      }

      if (form.password !== form.confirmPassword) {
        setMessage("Passwords do not match.");
        return;
      }
    } else {
      if (!form.identifier.trim() || !form.password) {
        setMessage("Enter your User ID/email and password.");
        return;
      }
    }

    // Frontend only: connect this form to your Express API
    // before using it to create accounts or log users in.
    setMessageType("info");
    setMessage(
      isSignup
        ? "Form validated. Connect the registration API to create your account."
        : "Form validated. Connect the login API to access your dashboard."
    );
  };

  return (
    <main
      className="relative flex min-h-screen items-center justify-center bg-cover bg-center px-4 py-10 sm:px-6"
      style={{
        backgroundImage: `linear-gradient(rgba(5, 24, 55, 0.78), rgba(5, 24, 55, 0.86)), url("${skitBackground}")`,
      }}
    >
      {/* Back to home */}

      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-5 top-5 flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20"
        >
          <ArrowLeft size={17} />
          Back to Home
        </button>
      )}

      {/* Main card */}

      <div className="w-full max-w-md overflow-hidden rounded-3xl bg-white shadow-2xl shadow-black/25">

        {/* Branding */}

        <div className="px-7 pb-5 pt-8 text-center sm:px-9">
          <img
            src={logo}
            alt="SKIT College Logo"
            className="mx-auto h-20 w-20 object-contain"
          />

          <h1 className="mt-3 text-xl font-bold text-[#102C57]">
            SKIT IoT Lab
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Inventory Management System
          </p>
        </div>

        {/* Tabs */}

        <div className="mx-7 grid grid-cols-2 rounded-xl bg-slate-100 p-1 sm:mx-9">
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              !isSignup
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Login
          </button>

          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`rounded-lg py-2.5 text-sm font-semibold transition ${
              isSignup
                ? "bg-white text-blue-700 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            Sign Up
          </button>
        </div>

        {/* Form */}

        <div className="px-7 pb-8 pt-6 sm:px-9">
          <h2 className="text-2xl font-bold text-slate-800">
            {isSignup ? "Create an account" : "Welcome back"}
          </h2>

          <p className="mt-2 text-sm leading-6 text-slate-500">
            {isSignup
              ? "Register to access the SKIT IoT Lab portal."
              : "Sign in to continue to your IoT Lab dashboard."}
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>

            {/* Signup-only fields */}

            {isSignup && (
              <>
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    Full name
                  </label>

                  <div className="relative">
                    <UserRound
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      placeholder="Enter your full name"
                      value={form.name}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="userId"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    User ID
                  </label>

                  <div className="relative">
                    <IdCard
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="userId"
                      name="userId"
                      type="text"
                      autoComplete="username"
                      placeholder="Choose a User ID"
                      value={form.userId}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-medium text-slate-700"
                  >
                    SKIT email
                  </label>

                  <div className="relative">
                    <Mail
                      size={18}
                      className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      placeholder="b123456@skit.ac.in"
                      value={form.email}
                      onChange={handleChange}
                      className={inputClass}
                      required
                    />
                  </div>

                  <p className="mt-1.5 text-xs text-slate-500">
                    Email must start with b and end with @skit.ac.in.
                  </p>
                </div>
              </>
            )}

            {/* Login-only field */}

            {!isSignup && (
              <div>
                <label
                  htmlFor="identifier"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  User ID or email
                </label>

                <div className="relative">
                  <UserRound
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="identifier"
                    name="identifier"
                    type="text"
                    autoComplete="username"
                    placeholder="Enter your User ID or email"
                    value={form.identifier}
                    onChange={handleChange}
                    className={inputClass}
                    required
                  />
                </div>
              </div>
            )}

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Password
              </label>

              <div className="relative">
                <LockKeyhole
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete={isSignup ? "new-password" : "current-password"}
                  placeholder={
                    isSignup ? "Create a password" : "Enter your password"
                  }
                  value={form.password}
                  onChange={handleChange}
                  className={`${inputClass} pr-12`}
                  required
                />

                <button
                  type="button"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>

              {isSignup && (
                <p className="mt-1.5 text-xs text-slate-500">
                  Use at least 6 characters.
                </p>
              )}
            </div>

            {/* Confirm password */}

            {isSignup && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="mb-2 block text-sm font-medium text-slate-700"
                >
                  Confirm password
                </label>

                <div className="relative">
                  <LockKeyhole
                    size={18}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                  />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    className={`${inputClass} pr-12`}
                    required
                  />

                  <button
                    type="button"
                    aria-label={
                      showConfirmPassword
                        ? "Hide confirm password"
                        : "Show confirm password"
                    }
                    onClick={() =>
                      setShowConfirmPassword((previous) => !previous)
                    }
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Role notice */}

            {isSignup && (
              <div className="rounded-xl border border-blue-100 bg-blue-50 p-3 text-xs leading-5 text-blue-800">
                New self-registered accounts are assigned the Viewer role.
                Admin and Manager access must be assigned through an
                authorized process.
              </div>
            )}

            {/* Message */}

            {message && (
              <div
                role="status"
                className={`rounded-lg px-3 py-3 text-sm ${
                  messageType === "info"
                    ? "bg-blue-50 text-blue-800"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {message}
              </div>
            )}

            {/* Submit */}

            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3.5 text-sm font-semibold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 active:scale-[0.99]"
            >
              {isSignup ? "Create Account" : "Sign In"}
            </button>
          </form>

          {/* Switch form */}

          <p className="mt-6 text-center text-sm text-slate-500">
            {isSignup
              ? "Already have an account?"
              : "Don't have an account?"}{" "}

            <button
              type="button"
              onClick={() => switchMode(isSignup ? "login" : "signup")}
              className="font-semibold text-blue-600 hover:text-blue-800"
            >
              {isSignup ? "Log in" : "Sign up"}
            </button>
          </p>
        </div>

        {/* Footer */}

        <div className="border-t border-slate-100 bg-slate-50 px-6 py-4 text-center">
          <div className="flex items-center justify-center gap-2 text-xs text-slate-500">
            <Cpu size={14} />
            SKIT IoT Inventory Management System
          </div>
        </div>
      </div>
    </main>
  );
}

export default AuthPage;
