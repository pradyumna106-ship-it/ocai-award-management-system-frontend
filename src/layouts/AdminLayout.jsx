import { useState } from "react";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { LayoutDashboard, FileText, Award, Users, LogOut, Menu } from "lucide-react";
import { Brand } from "../components/Header";
import { useAuth } from "../context/useAuth";

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const nav = [
    ["Overview", "/admin", LayoutDashboard, true],
    ["Nominations", "/admin/nominations", FileText],
    ["Awards", "/admin/awards", Award],
    ["Users", "/admin/users", Users],
    ["Profile", "/admin/profile", FileText]
  ];
  const sidebar = (
    <>
      <div className="px-6 py-7">
        <Brand inverse />
      </div>
      <nav className="mt-5 flex flex-1 flex-col gap-1 px-3">
        {nav.map(([label, path, Icon, end]) => (
          <NavLink
            key={path}
            to={path}
            end={end}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) => `admin-nav ${isActive ? "admin-nav-active" : ""}`}
          >
            <Icon size={18} /> {label}
          </NavLink>
        ))}
      </nav>
      <div className="border-t border-white/10 p-4">
        <div className="mb-3 flex items-center gap-3 px-2">
          <button
            type="button"
            onClick={() => navigate("/admin/profile")}
            className="mb-3 flex w-full items-center gap-3 px-2 text-left"
          >
            <span className="grid size-9 place-items-center rounded-full bg-white/10 text-xs font-bold">
              {(user?.name || user?.email || "A")[0].toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">
                {user?.name || "Administrator"}
              </p>
              <p className="text-xs text-white/40">Admin account</p>
            </div>
          </button>
        </div>
        <button onClick={logout} className="admin-nav w-full">
          <LogOut size={17} /> Sign out
        </button>
      </div>
    </>
  );
  return (
    <div className="min-h-screen bg-[#F6F3F1] lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-50 hidden w-64 flex-col bg-[#35101f] text-white lg:flex">
        {sidebar}
      </aside>
      {mobileOpen && (
        <>
          <div
            className="fixed inset-0 z-40 bg-black/40 lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 z-50 flex w-72 flex-col bg-[#35101f] text-white lg:hidden">
            {sidebar}
          </aside>
        </>
      )}
      <header className="flex h-20 items-center justify-between border-b border-[#5B1735]/8 bg-white px-5 lg:px-9">
        <button className="icon-btn lg:hidden" onClick={() => setMobileOpen(true)}>
          <Menu />
        </button>
        <div>
          <p className="text-xs font-bold uppercase tracking-[.2em] text-[#B08E27]">
            Management portal
          </p>
          <p className="mt-1 text-sm text-[#82747a]">OCAI Awards 2026</p>
        </div>
        <span className="rounded-full bg-[#5B1735]/7 px-3 py-1.5 text-xs font-bold text-[#5B1735]">
          Administrator
        </span>
      </header>
      <main className="p-5 lg:p-9">
        <Outlet />
      </main>
    </div>
  );
}
