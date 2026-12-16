
import { useState } from "react";
import { ArrowRight, Check } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { nominationService } from "../services/api.js";
import {
  PageHero,
  Field,
  FormSection,
  Modal,
} from "../components/Common";
import { useAwards } from "../hooks/useAwards";
import { unwrap } from "../utils/common.js";

const getCurrentUser = () => {
  try {
    return JSON.parse(localStorage.getItem("ocai_user") || "{}");
  } catch {
    return {};
  }
};

export default function NominationPage() {
  const { awards, loading: awardsLoading } = useAwards();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const currentUser = getCurrentUser();

  const [form, setForm] = useState({
    nominationType: "self",
    nomineeName: currentUser.name || "",
    award: searchParams.get("award") || "",
    reason: "",
  });

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const update = (key) => (event) => {
    setForm((prev) => ({
      ...prev,
      [key]: event.target.value,
    }));
  };

  const handleNominationType = (value) => {
    const user = getCurrentUser();

    setForm((prev) => ({
      ...prev,
      nominationType: value,
      nomineeName: value === "self" ? user.name || "" : "",
    }));

    setErrors({});
  };

  const validate = () => {
    const next = {};

    if (!form.nomineeName.trim()) {
      next.nomineeName = "Nominee name is required.";
    }

    if (!form.award) {
      next.award = "Please select an award.";
    }

    if (!form.reason.trim()) {
      next.reason = "Reason is required.";
    }

    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const requestConfirmation = (event) => {
    event.preventDefault();

    if (validate()) {
      setConfirming(true);
    }
  };

  const submit = async () => {
    setSubmitting(true);

    try {
      const user = getCurrentUser();

      // Match the backend nomination schema
      const payload = {
        user: user.id || user._id,
        award: form.award,
        nomineeName: form.nomineeName.trim(),
        reason: form.reason.trim(),
      };

      const nomination = unwrap(
        await nominationService.create(payload)
      );

      const id =
        nomination.nominationId ||
        nomination.id ||
        nomination._id;

      toast.success(
        id
          ? `Nomination submitted. ID: ${id}`
          : "Nomination submitted successfully."
      );

      navigate("/my-nominations", {
        state: { newId: id },
      });
    } catch (error) {
      toast.error(
        error.response?.data?.message ||
          error.message ||
          "Failed to submit nomination."
      );
    } finally {
      setSubmitting(false);
      setConfirming(false);
    }
  };

  return (
    <div>
      <PageHero
        kicker="Your nomination"
        title="Tell us who deserves to be celebrated."
        text="Share the nominee's name, select an award, and explain why they deserve recognition."
      />

      <section className="shell max-w-5xl py-16">
        <form
          onSubmit={requestConfirmation}
          className="space-y-7"
        >
          <FormSection
            number="01"
            title="Nomination details"
            text="Choose whom you want to nominate and the award they deserve."
          >
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nomination type" required>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    ["self", "Myself"],
                    ["someone", "Someone else"],
                  ].map(([value, label]) => (
                    <button
                      type="button"
                      key={value}
                      onClick={() =>
                        handleNominationType(value)
                      }
                      className={`choice ${
                        form.nominationType === value
                          ? "choice-active"
                          : ""
                      }`}
                    >
                      {form.nominationType === value && (
                        <Check size={15} />
                      )}
                      {label}
                    </button>
                  ))}
                </div>
              </Field>

              <Field
                label="Nominee name"
                required
                error={errors.nomineeName}
              >
                <input
                  className="input"
                  value={form.nomineeName}
                  onChange={update("nomineeName")}
                  placeholder="Full legal name"
                />
              </Field>

              <div className="sm:col-span-2">
                <Field
                  label="Award category"
                  required
                  error={errors.award}
                >
                  <select
                    className="input"
                    value={form.award}
                    onChange={update("award")}
                    disabled={awardsLoading}
                  >
                    <option value="">
                      {awardsLoading
                        ? "Loading awards..."
                        : "Select an award"}
                    </option>

                    {awards.map((item) => (
                      <option
                        key={item.id || item._id}
                        value={item.id || item._id}
                      >
                        {item.title}
                      </option>
                    ))}
                  </select>
                </Field>
              </div>
            </div>
          </FormSection>

          <FormSection
            number="02"
            title="Reason for nomination"
            text="Explain the nominee's achievements, contribution, and impact."
          >
            <Field
              label="Nomination reason"
              required
              error={errors.reason}
            >
              <textarea
                className="input min-h-52 resize-y"
                value={form.reason}
                onChange={update("reason")}
                placeholder="Explain why this person deserves this award..."
                maxLength={2000}
              />

              <span className="mt-2 block text-right text-xs text-[#998c91]">
                {form.reason.length} / 2000
              </span>
            </Field>
          </FormSection>

          <div className="flex flex-col-reverse items-center justify-between gap-4 sm:flex-row">
            <p className="max-w-lg text-xs leading-5 text-[#82747a]">
              By submitting, you confirm that the nomination
              details are accurate.
            </p>

            <button
              type="submit"
              className="btn-primary shrink-0 px-7 py-3.5"
            >
              Review nomination <ArrowRight size={17} />
            </button>
          </div>
        </form>
      </section>

      {confirming && (
        <Modal
          title="Submit this nomination?"
          onClose={() => setConfirming(false)}
        >
          <p className="text-sm leading-6 text-[#76686e]">
            Please confirm the nomination for{" "}
            <strong>{form.nomineeName}</strong>.
            You will be able to track your submission
            from your dashboard.
          </p>

          <div className="mt-7 flex justify-end gap-3">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setConfirming(false)}
            >
              Go back
            </button>

            <button
              type="button"
              className="btn-primary"
              onClick={submit}
              disabled={submitting}
            >
              {submitting
                ? "Submitting..."
                : "Confirm & submit"}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}
