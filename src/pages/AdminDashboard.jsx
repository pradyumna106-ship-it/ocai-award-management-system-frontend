import { useCallback, useEffect, useState } from "react";
import { ArrowRight, Award, CheckCircle2, Clock3, FileText, UserRound, Users, XCircle } from "lucide-react";
import { Link } from "react-router-dom";
import { adminService } from "../services/api.js";
import { AdminTitle, DataState, Status } from "../components/Common";
import { unwrap } from "../utils/common.js";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const fetchDashboard = useCallback(async () => {
    try {
      return { payload: unwrap(await adminService.dashboard()), failed: false };
    } catch {
      return { payload: null, failed: true };
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const result = await fetchDashboard();
      if (!active) return;
      if (result.failed) {
        setError(true);
      } else {
        setData(result.payload);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [fetchDashboard]);

  const load = async () => {
    setLoading(true);
    setError(false);
    const result = await fetchDashboard();
    if (result.failed) {
      setError(true);
    } else {
      setData(result.payload);
    }
    setLoading(false);
  };
  if (loading || error || !data || typeof data !== "object")
    return (
      <>
        <AdminTitle title="Overview" text="A live view of your awards programme." />
        <DataState loading={loading} error={error} onRetry={load} />
      </>
    );
  const stats = [
    ["Registered users", data.totalRegisteredUsers ?? data.totalUsers ?? 0, Users, "#5B1735"],
    ["Total nominations", data.totalNominations ?? 0, FileText, "#8b6c15"],
    ["Pending", data.pendingNominations ?? data.pending ?? 0, Clock3, "#c66a12"],
    ["Approved", data.approvedNominations ?? data.approved ?? 0, CheckCircle2, "#277a4c"],
    ["Rejected", data.rejectedNominations ?? data.rejected ?? 0, XCircle, "#b83a3a"],
  ];
  const total = Math.max(Number(data.totalNominations) || 1, 1);
  const recent = data.recentNominations || [];
  return (
    <>
      <AdminTitle title="Overview" text="A live view of your awards programme." />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {stats.map(([label, value, Icon, color]) => (
          <div className="stat-card" key={label}>
            <div className="flex items-center justify-between">
              <span
                className="grid size-10 place-items-center rounded-xl bg-[#5B1735]/6"
                style={{ color }}
              >
                <Icon size={19} />
              </span>
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#a09498]">
                Live
              </span>
            </div>
            <p className="mt-6 font-display text-4xl text-[#35101f]">{value}</p>
            <p className="mt-1 text-xs font-semibold text-[#82747a]">{label}</p>
          </div>
        ))}
      </div>
      <div className="mt-6 grid gap-6 xl:grid-cols-[.8fr_1.2fr]">
        <section className="admin-card">
          <h2 className="font-display text-2xl text-[#35101f]">Status overview</h2>
          <div className="mt-8 flex h-56 items-end justify-around gap-6 border-b border-[#5B1735]/10 px-5">
            {[
              ["Pending", data.pendingNominations ?? data.pending ?? 0, "#d47b23"],
              ["Approved", data.approvedNominations ?? data.approved ?? 0, "#3d9364"],
              ["Rejected", data.rejectedNominations ?? data.rejected ?? 0, "#c14d4d"],
            ].map(([label, value, color]) => (
              <div key={label} className="flex h-full flex-1 flex-col justify-end text-center">
                <p className="mb-2 text-sm font-bold">{value}</p>
                <div
                  className="mx-auto w-full max-w-20 rounded-t-lg transition-all"
                  style={{
                    height: `${Math.max((Number(value) / total) * 100, 5)}%`,
                    background: color,
                  }}
                />
                <p className="my-3 text-xs text-[#82747a]">{label}</p>
              </div>
            ))}
          </div>
        </section>
        <section className="admin-card">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl text-[#35101f]">Recent nominations</h2>
            <Link className="text-xs font-bold text-[#5B1735]" to="/admin/nominations">
              View all
            </Link>
          </div>
          {recent.length ? (
            <div className="mt-5 divide-y divide-[#5B1735]/8">
              {recent.slice(0, 5).map((item) => (
                <div key={item.id || item._id} className="flex items-center gap-4 py-4">
                  <span className="grid size-10 place-items-center rounded-full bg-[#5B1735]/7 text-[#5B1735]">
                    <UserRound size={17} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-[#3c3035]">
                      {item.nomineeName}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#998c91]">
                      {item.award?.title || item.awardTitle || "Award nomination"}
                    </p>
                  </div>
                  <Status status={item.status} />
                </div>
              ))}
            </div>
          ) : (
            <div className="py-16 text-center text-sm text-[#998c91]">No recent nominations.</div>
          )}
        </section>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        {[
          ["Review nominations", "/admin/nominations", FileText],
          ["Manage awards", "/admin/awards", Award],
          ["View users", "/admin/users", Users],
        ].map(([label, path, Icon]) => (
          <Link
            key={path}
            to={path}
            className="flex items-center justify-between rounded-2xl border border-[#5B1735]/10 bg-white p-5 font-semibold text-[#35101f] transition hover:-translate-y-0.5 hover:shadow-lg"
          >
            <span className="flex items-center gap-3">
              <Icon size={18} className="text-[#B08E27]" />
              {label}
            </span>
            <ArrowRight size={17} />
          </Link>
        ))}
      </div>
    </>
  );
}
