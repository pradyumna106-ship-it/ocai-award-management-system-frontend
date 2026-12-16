import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, FileText, Trophy, X, XCircle } from "lucide-react";
import { adminService } from "../services/api.js";
import { useAwards } from "../hooks/useAwards.js";
import { formatDate, normalizeStatus, unwrap } from "../utils/common.js";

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

export function Field({ label, error, required, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-[#3c3035]">
        {label}
        {required && <span className="text-[#9b214e]"> *</span>}
      </span>
      {children}
      {error && <span className="mt-1.5 block text-xs font-medium text-red-600">{error}</span>}
    </label>
  );
}

export function DataState({ loading, error, empty, onRetry, emptyText = "Nothing to show yet." }) {
  if (loading)
    return (
      <div className="grid min-h-52 place-items-center">
        <div className="spinner" />
      </div>
    );
  if (error)
    return (
      <div className="empty-state">
        <XCircle className="text-[#9b214e]" size={30} />
        <h3 className="mt-4 font-display text-2xl text-[#35101f]">Unable to load data</h3>
        <p className="mt-2 max-w-sm text-sm text-[#76686e]">
          Check that the API is available and your environment URL is configured.
        </p>
        {onRetry && (
          <button className="btn-secondary mt-5" onClick={onRetry}>
            Try again
          </button>
        )}
      </div>
    );
  if (empty)
    return (
      <div className="empty-state">
        <FileText className="text-[#B08E27]" size={30} />
        <h3 className="mt-4 font-display text-2xl text-[#35101f]">No results found</h3>
        <p className="mt-2 text-sm text-[#76686e]">{emptyText}</p>
      </div>
    );
  return null;
}

export function AwardCard({ award, index }) {
  const id = award.id || award._id;
  return (
    <article className="award-card">
      <div className="flex items-start justify-between">
        <span className="grid size-12 place-items-center rounded-2xl bg-[#5B1735]/7 text-[#5B1735]">
          <Award size={22} />
        </span>
        <span className="text-xs font-bold text-[#5B1735]/25">
          {String(index + 1).padStart(2, "0")}
        </span>
      </div>
      <p className="mt-7 text-[10px] font-bold uppercase tracking-[.2em] text-[#B08E27]">
        {award.category || "OCAI Award"}
      </p>
      <h2 className="mt-2 font-display text-3xl text-[#35101f]">{award.title}</h2>
      <p className="mt-4 line-clamp-3 text-sm leading-6 text-[#76686e]">{award.description}</p>
      <div className="mt-6 border-t border-[#5B1735]/8 pt-5">
        <p className="text-xs font-bold uppercase tracking-wider text-[#4c3e43]">Eligibility</p>
        <p className="mt-2 line-clamp-2 text-xs leading-5 text-[#82747a]">
          {award.eligibilityCriteria ||
            award.eligibility ||
            "See nomination form for eligibility details."}
        </p>
      </div>
      <Link
        to={`/nominate${id ? `?award=${id}` : ""}`}
        className="btn-secondary mt-7 w-full justify-center"
      >
        Nominate now <ArrowRight size={16} />
      </Link>
    </article>
  );
}

export function AdminTitle({ title, text, action }) {
  return (
    <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
      <div>
        <h1 className="font-display text-4xl text-[#35101f]">{title}</h1>
        {text && <p className="mt-2 max-w-2xl text-sm leading-6 text-[#82747a]">{text}</p>}
      </div>
      {action}
    </div>
  );
}

export function PageHero({ kicker, title, text }) {
  return (
    <section className="bg-[#35101f] py-20 text-white">
      <div className="shell">
        <p className="text-xs font-bold uppercase tracking-[.25em] text-[#E4C65C]">{kicker}</p>
        <h1 className="mt-4 max-w-3xl font-display text-5xl leading-tight sm:text-6xl">{title}</h1>
        <p className="mt-5 max-w-xl text-base leading-7 text-white/60">{text}</p>
      </div>
    </section>
  );
}

export function FormSection({ number, title, text, children }) {
  return (
    <section className="rounded-2xl border border-[#5B1735]/10 bg-white p-6 shadow-sm sm:p-8">
      <div className="mb-7 flex gap-4 border-b border-[#5B1735]/8 pb-6">
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#5B1735] text-xs font-bold text-white">
          {number}
        </span>
        <div>
          <h2 className="font-display text-2xl text-[#35101f]">{title}</h2>
          <p className="mt-1 text-sm text-[#82747a]">{text}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function Modal({ title, children, onClose, wide = false }) {
  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-[#251019]/60 p-4 backdrop-blur-sm"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <div
        className={`max-h-[90vh] w-full overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl sm:p-8 ${wide ? "max-w-3xl" : "max-w-lg"}`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 className="font-display text-3xl text-[#35101f]">{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="mt-5">{children}</div>
      </div>
    </div>
  );
}

export function Status({ status }) {
  const value = normalizeStatus(status);
  return (
    <span className={`status status-${value.toLowerCase()}`}>
      <span className="size-1.5 rounded-full bg-current" />
      {value}
    </span>
  );
}

export function NominationDetail({ item, onClose, actions }) {
  const { awards } = useAwards();
  const [userDetails, setUserDetails] = useState(null);

  useEffect(() => {
    if (!item.user) return;
    let active = true;
    (async () => {
      try {
        const response = await adminService.userDetail(item.user);
        const user = unwrap(response, "user");
        if (active) {
          setUserDetails(user);
          console.log("User Details:", user);
        }
      } catch (error) {
        console.error("Error fetching user details:", error);
      }
    })();
    return () => {
      active = false;
    };
  }, [item.user]);
  const details = [
    ["Nomination ID", item.nominationId || item.id || item._id],
    ["Nominee", item.nomineeName],
    ["Award", awards.find((award) => award._id === item.award)?.title || "—"],
    ["Email", userDetails?.email || "—"],
    ["Submitted", formatDate(item.createdAt || item.submissionDate)],
  ];
  

  return (
    <Modal title="Nomination details" onClose={onClose} wide>
      <div className="grid gap-4 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label} className="rounded-xl bg-[#FAF9F6] p-4">
            <p className="text-[10px] font-bold uppercase tracking-wider text-[#998c91]">{label}</p>
            <p className="mt-2 text-sm font-semibold text-[#3c3035]">{value || "—"}</p>
          </div>
        ))}
      </div>
      {item.biography && (
        <div className="mt-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#998c91]">Biography</p>
          <p className="mt-2 text-sm leading-7 text-[#65585d]">{item.biography}</p>
        </div>
      )}
      {item.adminRemarks && (
        <div className="mt-5 rounded-xl border border-[#D4AF37]/25 bg-[#D4AF37]/8 p-4">
          <p className="text-xs font-bold text-[#765f19]">Admin remarks</p>
          <p className="mt-2 text-sm">{item.adminRemarks}</p>
        </div>
      )}
      {actions}
    </Modal>
  );
}
