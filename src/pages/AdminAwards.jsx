import { useState } from "react";
import { Award, Pencil, Plus } from "lucide-react";
import { toast } from "sonner";
import { adminService } from "../services/api.js";
import { AdminTitle, DataState, Modal, Field } from "../components/Common";
import { useAwards } from "../hooks/useAwards";

export default function AdminAwards() {
    const { awards, loading, error, reload } = useAwards();
    const [editing, setEditing] = useState(null);
    const blank = {
      title: "",
      category: "",
      description: "",
      eligibilityCriteria: "",
      isActive: true,
    };
    const [form, setForm] = useState(blank);
    const open = (award = null) => {
      setEditing(award || {});
      setForm(award ? { ...blank, ...award } : blank);
    };
    const save = async (event) => {
    event.preventDefault();

    try {
      const payload = {
        title: form.title,
        category: form.category,
        description: form.description,
        eligibilityCriteria: form.eligibilityCriteria,
        isActive: form.isActive,
      };

      console.log("Award payload:", payload);
      if (editing?._id || editing?.id) {
        await adminService.updateAward(editing._id || editing.id, payload);
        toast.success("Award updated successfully.");
      } else {
        await adminService.createAward(payload);
        toast.success("Award created successfully.");
      }

      setEditing(null);
      reload();
    } catch (error) {
      console.error(
        "Create award error:",
        error.response?.data || error
      );
    }
  };
  const toggle = async (award) => {
      await adminService.updateAward(award._id, { isActive: !award.isActive });
      toast.success(`Award ${award.isActive ? "deactivated" : "activated"}.`);
      reload();
    };
    const deleteAward = async (award) => {
    const awardId = award?._id || award?.id;

    if (!awardId) {
      toast.error("Invalid award ID.");
      return;
    }

    if (!window.confirm(`Are you sure you want to delete "${award.title}"?`)) {
      return;
    }

    try {
      await adminService.deleteAward(awardId);

      toast.success("Award deleted successfully.");

      setEditing(null);
      reload();

    } catch (error) {
      console.error("Delete award error:", error.response?.data || error);

      toast.error(
        error.response?.data?.message || "Failed to delete award."
      );
    }
  };

  return (
    <>
      <AdminTitle
        title="Award categories"
        text="Create and maintain the categories open for nomination."
        action={
          <button className="btn-primary" onClick={() => open()}>
            <Plus size={17} /> Add award
          </button>
        }
      />
      <DataState loading={loading} error={error} onRetry={reload} empty={!awards.length} />
      {!loading && !error && awards.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {awards.map((award) => (
            <article className="admin-card" key={award.id || award._id}>
              <div className="flex items-start justify-between">
                <span className="grid size-11 place-items-center rounded-xl bg-[#5B1735]/7 text-[#5B1735]">
                  <Award size={20} />
                </span>
                <span
                  className={`status ${award.isActive !== false ? "status-accepted" : "bg-gray-100 text-gray-500"}`}
                >
                  {award.isActive !== false ? "Active" : "Inactive"}
                </span>
              </div>
              <h2 className="mt-5 font-display text-2xl text-[#35101f]">{award.title}</h2>
              <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#82747a]">
                {award.description}
              </p>
              <div className="mt-6 flex gap-2 border-t border-[#5B1735]/8 pt-4">
                <button className="btn-secondary flex-1 justify-center" onClick={() => open(award)}>
                  <Pencil size={15} /> Edit
                </button>
                <button
                  className="btn-secondary flex-1 justify-center"
                  onClick={() => toggle(award)}
                >
                  {award.isActive !== false ? "Deactivate" : "Activate"}
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
      {editing && (
        <Modal
          title={editing.id || editing._id ? "Edit award" : "Add award"}
          onClose={() => setEditing(null)}
          wide
        >
          <form onSubmit={save} className="grid gap-5 sm:grid-cols-2">
            <Field label="Award title" required>
              <input
                className="input"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </Field>
            <Field label="Category">
              <input
                className="input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Description" required>
                <textarea
                  className="input min-h-28"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Eligibility criteria" required>
                <textarea
                  className="input min-h-28"
                  value={form.eligibilityCriteria}
                  onChange={(e) => setForm({ ...form, eligibilityCriteria: e.target.value })}
                />
              </Field>
            </div>
            <label className="flex items-center gap-3 text-sm font-semibold">
              <input
                type="checkbox"
                checked={form.isActive}
                onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
              />{" "}
              Active and open for nominations
            </label>
            <div className="flex justify-end gap-3 sm:col-span-2">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setEditing(null)}
            >
              Cancel
            </button>

            {(editing?._id || editing?.id) && (
              <button
                type="button"
                className="btn-danger"
                onClick={() => deleteAward(editing)}
              >
                Delete award
              </button>
            )}

            <button type="submit" className="btn-primary">
              Save award
            </button>
          </div>
          </form>
        </Modal>
      )}
    </>
  );
}
