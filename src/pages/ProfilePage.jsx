
import { useMemo } from "react";
import {
  UserRound,
  Mail,
  ShieldCheck,
  CalendarDays,
  Clock,
  Fingerprint,
  Award,
  FileText,
  Settings,
  Users,
  LayoutDashboard,
  CheckCircle2,
} from "lucide-react";

import { useAuth } from "../context/useAuth";

const formatDate = (date) => {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "Not available";

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .map((word) => word[0])
    .join("")
    .slice(0, 2)
    .toUpperCase() || "U";

const InfoCard = ({ icon: Icon, label, value }) => (
  <div className="bg-[#fcfafb] border border-[#eee8eb] rounded-xl p-4">
    <div className="flex items-center gap-3 mb-3">
      <div className="w-10 h-10 rounded-lg bg-[#f3e9ed] text-[#6b3148] flex items-center justify-center">
        <Icon size={19} />
      </div>
      <p className="text-xs text-[#898184]">{label}</p>
    </div>

    <p className="text-sm font-semibold text-[#351421] break-all">
      {value || "Not provided"}
    </p>
  </div>
);

const SectionTitle = ({ children }) => (
  <h2 className="font-serif text-2xl text-[#351421] mb-5">
    {children}
  </h2>
);

export default function ProfilePage() {
  const { user } = useAuth();

  const storedUser = useMemo(() => {
    try {
      return JSON.parse(localStorage.getItem("ocai_user") || "{}");
    } catch {
      return {};
    }
  }, []);

  // AuthContext user takes priority over localStorage.
  const account = {
    ...storedUser,
    ...user,
  };

  const isAdmin = account?.role?.toLowerCase() === "admin";

  const name = account?.name || account?.username || "User";
  const email = account?.email || "Not available";
  const userId = account?._id || account?.id || "Not available";
  const role = isAdmin ? "Administrator" : "Candidate";

  const createdAt = formatDate(account?.createdAt);
  const updatedAt = formatDate(account?.updatedAt);

  return (
    <div className="p-4 md:p-8 lg:p-10 text-[#351421] min-h-screen">

      {/* Header */}
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-[#9b7886] mb-2">
          Account Management
        </p>

        <h1 className="font-serif text-3xl md:text-4xl mb-2">
          {isAdmin ? "Administrator Profile" : "My Profile"}
        </h1>

        <p className="text-sm text-[#898184]">
          {isAdmin
            ? "View your administrator account and access information."
            : "View your candidate account and personal information."}
        </p>
      </div>

      {/* Profile Banner */}
      <div className="bg-white border border-[#ebe7e8] rounded-2xl p-6 md:p-8 mb-6">
        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-6">

          <div className="w-24 h-24 shrink-0 rounded-full bg-[#f3e9ed] border-4 border-[#faf6f7] text-[#531e36] flex items-center justify-center font-serif text-3xl">
            {getInitials(name)}
          </div>

          <div className="text-center sm:text-left flex-1 min-w-0">
            <h2 className="font-serif text-2xl md:text-3xl mb-2">
              {name}
            </h2>

            <p className="text-sm text-[#898184] mb-3 break-all">
              {email}
            </p>

            <div className="flex flex-wrap justify-center sm:justify-start gap-2">
              <span className="px-4 py-2 bg-[#f7f1f3] text-[#6a2b45] rounded-full text-xs font-bold">
                {role}
              </span>

              <span className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-xs font-bold flex items-center gap-2">
                <span className="w-2 h-2 bg-green-600 rounded-full" />
                Account Active
              </span>
            </div>
          </div>

          <div className="hidden lg:block text-right">
            <p className="text-xs text-[#898184] mb-2">
              Account Created
            </p>
            <p className="text-sm font-semibold">
              {createdAt}
            </p>
          </div>
        </div>
      </div>

      {/* Role-specific overview */}
      {isAdmin ? (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <InfoCard
            icon={LayoutDashboard}
            label="Account Type"
            value="Admin Dashboard Access"
          />

          <InfoCard
            icon={Users}
            label="Access Level"
            value="Administrator"
          />

          <InfoCard
            icon={ShieldCheck}
            label="Account Status"
            value="Active"
          />

        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

          <InfoCard
            icon={Award}
            label="Programme"
            value="OCAI Awards 2026"
          />

          <InfoCard
            icon={FileText}
            label="Account Type"
            value="Candidate Account"
          />

          <InfoCard
            icon={CheckCircle2}
            label="Account Status"
            value="Active"
          />

        </div>
      )}

      {/* Main Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.5fr)_minmax(280px,1fr)] gap-6">

        {/* Account Information */}
        <div className="bg-white border border-[#ebe7e8] rounded-2xl p-6 md:p-8">

          <SectionTitle>
            {isAdmin ? "Administrator Information" : "Candidate Information"}
          </SectionTitle>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">

            <InfoCard
              icon={UserRound}
              label="Full Name"
              value={name}
            />

            <InfoCard
              icon={Mail}
              label="Email Address"
              value={email}
            />

            <InfoCard
              icon={Fingerprint}
              label="Account ID"
              value={userId}
            />

            <InfoCard
              icon={ShieldCheck}
              label="Account Role"
              value={role}
            />

            <InfoCard
              icon={CalendarDays}
              label="Registration Date"
              value={createdAt}
            />

            <InfoCard
              icon={Clock}
              label="Last Account Update"
              value={updatedAt}
            />

          </div>
        </div>

        {/* Role-specific panel */}
        <div className="space-y-6">

          <div className="bg-white border border-[#ebe7e8] rounded-2xl p-6">

            <SectionTitle>
              {isAdmin ? "Administrator Access" : "Candidate Dashboard"}
            </SectionTitle>

            {isAdmin ? (
              <div className="space-y-4">

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <Users size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      User Management
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Manage registered candidate accounts.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <Award size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Award Management
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Create, update and manage awards.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <FileText size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Nomination Management
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Review and manage submitted nominations.
                    </p>
                  </div>
                </div>

              </div>
            ) : (
              <div className="space-y-4">

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <Award size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Explore Awards
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Explore available awards and their eligibility.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <FileText size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      My Nominations
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Submit nominations and track their status.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
                    <CheckCircle2 size={19} />
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold">
                      Nomination Updates
                    </h4>
                    <p className="text-xs text-[#898184] mt-1">
                      Stay informed about nomination decisions.
                    </p>
                  </div>
                </div>

              </div>
            )}
          </div>

          {/* Security */}
          <div className="bg-white border border-[#ebe7e8] rounded-2xl p-6">

            <SectionTitle>Account Security</SectionTitle>

            <div className="flex items-center justify-between gap-3 py-3 border-b border-[#eee9eb]">
              <div className="flex items-center gap-3">
                <LockIcon />
                <div>
                  <p className="text-sm font-semibold">Password</p>
                  <p className="text-xs text-[#898184]">
                    Password is securely stored.
                  </p>
                </div>
              </div>

              <span className="text-xs text-green-700 font-bold">
                Protected
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 pt-4">
              <div className="flex items-center gap-3">
                <ShieldCheck size={22} className="text-[#6b3148]" />
                <div>
                  <p className="text-sm font-semibold">
                    Account Verification
                  </p>
                  <p className="text-xs text-[#898184]">
                    Your account role is {role.toLowerCase()}.
                  </p>
                </div>
              </div>

              <span className="text-xs text-green-700 font-bold">
                Active
              </span>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}

function LockIcon() {
  return (
    <div className="w-10 h-10 rounded-xl bg-[#f7f3f4] text-[#6b3148] flex items-center justify-center shrink-0">
      <Settings size={19} />
    </div>
  );
}
