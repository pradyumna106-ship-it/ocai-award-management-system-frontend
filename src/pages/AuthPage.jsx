import { useState } from "react";
import { ArrowRight, Eye, EyeOff, Trophy } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useAuth } from "../context/useAuth";
import { Brand, Field } from "../components/Common";
export default function AuthPage({ mode }) {
  const isLogin = mode === "login";
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [form, setForm] = useState({ name: "", email: "", password: "", confirmPassword: "" });
  
  const submit = async (event) => {
    event.preventDefault();

    const next = {};

    if (!isLogin && !form.name.trim()) {
      next.name = "Please enter your full name.";
    }

    if (!/^\S+@\S+\.\S+$/.test(form.email)) {
      next.email = "Enter a valid email address.";
    }

    if (form.password.length < 8) {
      next.password = "Password must be at least 8 characters.";
    }

    if (!isLogin && form.password !== form.confirmPassword) {
      next.confirmPassword = "Passwords do not match.";
    }

    setErrors(next);

    if (Object.keys(next).length) return;

    setLoading(true);

    try {
      const loggedInUser = isLogin
        ? await login({
            email: form.email,
            password: form.password,
          })
        : await register({
            name: form.name,
            email: form.email,
            password: form.password,
            role: form.role
          });
          console.log("loggedInUser:", loggedInUser)
      toast.success(
        isLogin
          ? "Welcome back."
          : "Your account has been created."
      );

      navigate(
        loggedInUser?.role === "admin"
          ? "/admin"
          : "/my-nominations"
      );

    } catch (error) {
      console.error("Authentication error:", error);
      toast.error("Authentication failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen lg:grid-cols-[.8fr_1.2fr]">
      <aside className="relative hidden overflow-hidden bg-[#35101f] p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="hero-orb left-[-8rem] top-1/3 size-80 bg-[#7d284c]" />
        <Brand inverse />
        <div className="relative max-w-md">
          <Trophy className="mb-8 text-[#E4C65C]" size={44} strokeWidth={1.2} />
          <blockquote className="font-display text-4xl leading-tight">
            “Recognition turns a quiet contribution into a shared inspiration.”
          </blockquote>
          <p className="mt-6 text-sm uppercase tracking-[.2em] text-white/40">OCAI Awards 2026</p>
        </div>
        <p className="relative text-xs text-white/30">Celebrating impact. Inspiring possibility.</p>
      </aside>
      <main className="flex items-center justify-center bg-[#FAF9F6] px-5 py-14">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden">
            <Brand />
          </div>
          <p className="section-kicker">{isLogin ? "Welcome back" : "Join the awards community"}</p>
          <h1 className="mt-3 font-display text-4xl text-[#35101f]">
            {isLogin ? "Sign in to continue" : "Create your account"}
          </h1>
          <p className="mt-3 text-sm leading-6 text-[#76686e]">
            {isLogin
              ? "Manage your nominations and follow every update."
              : "Start recognising the people making a difference."}
          </p>
          <form onSubmit={submit} className="mt-8 space-y-5" noValidate>
            {!isLogin && (
              <Field label="Full name" required error={errors.name}>
                <input
                  className="input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your full name"
                />
              </Field>
            )}
            <Field label="Email address" required error={errors.email}>
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="you@example.com"
              />
            </Field>
            <Field label="Password" required error={errors.password}>
              <div className="relative">
                <input
                  className="input pr-12"
                  type={showPassword ? "text" : "password"}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                />
                <button
                  type="button"
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-[#82747a]"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </Field>
            <Field label="User role" required error={errors.role}>
              <select
                className="input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="">Select a role</option>
                <option value="user">User</option>
                <option value="admin">Admin</option>
              </select>
            </Field>
            {!isLogin && (
              <Field label="Confirm password" required error={errors.confirmPassword}>
                <input
                  className="input"
                  type="password"
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Repeat your password"
                />
              </Field>
            )}
            <button className="btn-primary w-full justify-center py-3.5" disabled={loading}>
              {loading ? "Please wait…" : isLogin ? "Sign in" : "Create account"}{" "}
              {!loading && <ArrowRight size={17} />}
            </button>
          </form>
          <p className="mt-7 text-center text-sm text-[#76686e]">
            {isLogin ? "New to OCAI Awards?" : "Already have an account?"}{" "}
            <Link className="font-bold text-[#5B1735]" to={isLogin ? "/register" : "/login"}>
              {isLogin ? "Create an account" : "Sign in"}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
