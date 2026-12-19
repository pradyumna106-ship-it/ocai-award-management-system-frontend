import { useCallback, useEffect, useState } from "react";
import { Plus, Search, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { nominationService } from "../services/api.js";
import { PageHero, DataState, Status, NominationDetail } from "../components/Common";
import { formatDate, normalizeStatus, unwrap } from "../utils/common.js";

export default function CustomerDashboard() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);

  const fetchMyNominations = useCallback(async () => {
    try {
      const list = unwrap(await nominationService.mine(), "nominations");
      return { list: Array.isArray(list) ? list : [], failed: false };
    } catch {
      return { list: null, failed: true };
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const result = await fetchMyNominations();
      if (!active) return;
      if (result.failed) {
        setError(true);
      } else {
        setItems(result.list);
      }
      setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [fetchMyNominations]);

  const load = async () => {
    setLoading(true);
    setError(false);
    const result = await fetchMyNominations();
    if (result.failed) {
      setError(true);
    } else {
      setItems(result.list);
    }
    setLoading(false);
  };
  const filtered = items.filter((item) => {
    const label = item.award?.title || item.awardTitle || item.awardCategory?.title || "";
    return (
      `${item.nominationId} ${item.nomineeName} ${label}`
        .toLowerCase()
        .includes(search.toLowerCase()) &&
      (status === "All" || normalizeStatus(item.status) === status)
    );
  });
  return (
    <div>
      <PageHero
        kicker="Personal dashboard"
        title="My nominations"
        text="Review every submission and follow its progress through the awards process."
      />
      <section className="shell py-14">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex flex-1 flex-col gap-3 sm:flex-row">
            <div className="relative max-w-lg flex-1">
              <Search
                className="absolute left-4 top-1/2 -translate-y-1/2 text-[#998c91]"
                size={17}
              />
              <input
                className="input bg-white pl-11"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search nominations…"
              />
            </div>
            <select
              className="input bg-white sm:w-44"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              {["All", "Pending", "Approved", "Rejected"].map((item) => (
                <option key={item}>{item}</option>
              ))}
            </select>
          </div>
          <Link to="/nominate" className="btn-primary shrink-0">
            <Plus size={17} /> New nomination
          </Link>
        </div>
        <DataState
          loading={loading}
          error={error}
          onRetry={load}
          empty={!filtered.length}
          emptyText="Your submitted nominations will appear here."
        />
        {!loading && !error && filtered.length > 0 && (
          <div className="overflow-hidden rounded-2xl border border-[#5B1735]/10 bg-white shadow-sm">
            <div className="overflow-x-auto">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Nomination</th>
                    <th>Award</th>
                    <th>Submitted</th>
                    <th>Status</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((item) => (
                    <tr key={item.id || item._id}>
                      <td>
                        <p className="font-semibold text-[#35101f]">{item.nomineeName}</p>
                        <p className="mt-1 text-xs text-[#998c91]">
                          {item.nominationId || item.id || item._id}
                        </p>
                      </td>
                      <td>
                        {item.award?.title || item.awardTitle || item.awardCategory?.title || "—"}
                      </td>
                      <td>{formatDate(item.createdAt || item.submissionDate)}</td>
                      <td>
                        <Status status={item.status} />
                      </td>
                      <td className="text-right">
                        <button
                          className="icon-btn ml-auto"
                          onClick={() => setSelected(item)}
                          aria-label="View details"
                        >
                          <Eye size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>
      {selected && <NominationDetail item={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}
