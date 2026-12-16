import { useCallback, useEffect, useState } from "react";
import { CheckCircle2, Search, XCircle } from "lucide-react";
import { toast } from "sonner";
import { adminService } from "../services/api.js";
import { AdminTitle, DataState, Status, NominationDetail, Field } from "../components/Common";
import { useAwards } from "../hooks/useAwards.js";
import { formatDate, normalizeStatus, unwrap } from "../utils/common.js";

export default function AdminNominations() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [selected, setSelected] = useState(null);
  const [remarks, setRemarks] = useState("");
  const { awards } = useAwards();

  const fetchNominations = useCallback(async () => {
    try {
      const list = unwrap(await adminService.nominations(), "nominations");
      return { list: Array.isArray(list) ? list : [], failed: false };
    } catch {
      return { list: null, failed: true };
    }
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const result = await fetchNominations();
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
  }, [fetchNominations]);

  const load = async () => {
    setLoading(true);
    setError(false);
    const result = await fetchNominations();
    if (result.failed) {
      setError(true);
    } else {
      setItems(result.list);
    }
    setLoading(false);
  };
  const filtered = items.filter((item) =>
      `${item.nomineeName} ${item.nominationId || ""}`
          .toLowerCase()
          .includes(search.toLowerCase()) &&

      (status === "All" || normalizeStatus(item.status) === status)
  );
  const updateStatus = async (nextStatus) => {
    await adminService.updateNomination(selected._id, {
      status: nextStatus.toLowerCase(),
      remarks,
    });
    toast.success(`Nomination ${nextStatus.toLowerCase()}.`);
    setSelected(null);
    setRemarks("");
    load();
  };
  return (
    <>
      <AdminTitle
        title="Nominations"
        text="Review, search, and make decisions on every submission."
      />
      <div className="admin-card p-0">
        <div className="flex flex-col gap-3 border-b border-[#5B1735]/8 p-4 sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#998c91]" size={17} />
            <input
              className="input bg-[#FAF9F6] pl-11"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by nominee or ID…"
            />
          </div>
          <select
            className="input sm:w-44"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            {["All", "Pending", "Approved", "Rejected"].map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <DataState loading={loading} error={error} onRetry={load} empty={!filtered.length} />
        {!loading && !error && filtered.length > 0 && (
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Nominee</th>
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
                      {awards.find((award) => award._id === item.award)?.title || "—"}
                    </td>
                    <td>{formatDate(item.createdAt || item.submissionDate)}</td>
                    <td>
                      <Status status={item.status} />
                    </td>
                    <td>
                      <button
                        className="btn-secondary ml-auto py-2"
                        onClick={() => {
                          setSelected(item);
                          setRemarks(item.adminRemarks || "");
                        }}
                      >
                        Review
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      {selected && (
        <NominationDetail
          item={selected}
          onClose={() => setSelected(null)}
          actions={
            <div className="mt-6 border-t border-[#5B1735]/8 pt-5">
              <Field label="Admin remarks">
                <textarea
                  className="input min-h-24"
                  value={remarks}
                  onChange={(e) => setRemarks(e.target.value)}
                  placeholder="Add notes about this decision…"
                />
              </Field>
              <div className="mt-5 flex flex-wrap justify-end gap-3">
                <button className="btn-danger" onClick={() => updateStatus("Rejected")}>
                  <XCircle size={16} /> Reject
                </button>
                <button className="btn-success" onClick={() => updateStatus("Approved")}>
                  <CheckCircle2 size={16} /> Approve
                </button>
              </div>
            </div>
          }
        />
      )}
    </>
  );
}
