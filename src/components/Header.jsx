import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Trophy, LogOut, Menu, X } from "lucide-react";
import { useAuth } from "../context/useAuth";

export function Brand({ inverse = false }) {
  return (
    <Link to="/" className="group flex items-center gap-3">
      <span
        className={`grid size-10 place-items-center rounded-full border ${inverse ? "border-white/25 bg-white/10" : "border-[#5B1735]/15 bg-[#5B1735]"}`}
      >
        <Trophy className="text-[#E3C664]" size={19} />
      </span>
      <span className={inverse ? "text-white" : "text-[#33101f]"}>
        <span className="block font-display text-xl leading-none tracking-tight">OCAI</span>
        <span
          className={`mt-1 block text-[9px] font-bold uppercase tracking-[.28em] ${inverse ? "text-white/55" : "text-[#7b5c69]"}`}
        >
          Awards 2026
        </span>
      </span>
    </Link>
  );
}

export default function Header() {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const links = [
    ["Home", "/"],
    ["Awards", "/awards"],
    ["How it works", "/#how-it-works"],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-[#5B1735]/8 bg-[#FAF9F6]/90 backdrop-blur-xl">
      <div className="shell flex h-20 items-center justify-between">
        <Brand />
        <nav className="hidden items-center gap-8 md:flex">
            {links.map(([label, href]) => (
              <NavLink
                key={label}
                to={href}
                className={({ isActive }) =>
                  `nav-link ${isActive ? "text-[#5B1735]" : ""}`
                }
              >
                {label}
              </NavLink>
            ))}
          </nav>
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                className="btn-secondary"
                to={user.role === "admin" ? "/admin" : "/my-nominations"}
              >
                Dashboard
              </Link>
              <button className="icon-btn" onClick={logout} aria-label="Log out">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link className="px-4 py-2 text-sm font-semibold text-[#5B1735]" to="/login">
                Sign in
              </Link>
              <Link className="btn-primary" to="/register">
                Create account
              </Link>
            </>
          )}
        </div>
        <button
          className="icon-btn md:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Toggle menu"
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>
      {open && (
        <div className="border-t border-[#5B1735]/10 bg-white p-5 md:hidden">
          <div className="flex flex-col gap-2">
            {links.map(([label, href]) => (
              <Link
                key={label}
                to={href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-4 py-3 font-medium"
              >
                {label}
              </Link>
            ))}
            <Link
              className="btn-primary mt-2 justify-center"
              to={user ? "/my-nominations" : "/login"}
              onClick={() => setOpen(false)}
            >
              {user ? "Open dashboard" : "Sign in"}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
