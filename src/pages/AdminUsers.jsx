import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { AdminTitle } from "../components/Common";
import { adminService } from "../services/api.js";

export default function AdminUsers() {
  const [usersData, setUsersData] = useState([]);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await adminService.users();
        setUsersData(response.data);
      } catch (error) {
        console.error("Error fetching users:", error);
      }
    };
    fetchUsers();
  }, []);
  console.log("Fetched users data:", usersData);
  return (
    <>
      <AdminTitle
        title="Registered users"
        text="View account details and associated nominations."
      />
      <div className="empty-state rounded-2xl border border-[#5B1735]/10 bg-white">
        <Users className="text-[#B08E27]" size={34} />
        
        {usersData.length > 0 ? (
          <div className="mt-5 w-full">
            <h2 className="font-display text-2xl text-[#35101f]">
              User List ({usersData.length})
            </h2>

            <div className="mt-4 overflow-x-auto rounded-xl border border-[#5B1735]/10">
              <table className="w-full text-left">
                <thead className="bg-[#5B1735]/5">
                  <tr className="text-sm text-[#35101f]">
                    <th className="px-5 py-4 font-semibold">S.No</th>
                    <th className="px-5 py-4 font-semibold">Name</th>
                    <th className="px-5 py-4 font-semibold">Email</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-[#5B1735]/10">
                  {usersData.map((user, index) => (
                    <tr
                      key={user._id}
                      className="transition-colors hover:bg-[#FAF9F6]"
                    >
                      <td className="px-5 py-4 text-sm text-[#76686e]">
                        {index + 1}
                      </td>

                      <td className="px-5 py-4 font-medium text-[#35101f]">
                        {user.name}
                      </td>

                      <td className="px-5 py-4 text-sm text-[#76686e]">
                        {user.email}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : (
          <>
            <h2 className="mt-5 font-display text-3xl text-[#35101f]">
              User data endpoint required
            </h2>

            <p className="mt-3 max-w-lg text-sm leading-6 text-[#76686e]">
              The provided API contract does not include a user-list or user-detail
              endpoint. This screen is intentionally not connected to an invented endpoint.
            </p>

            <div className="mt-5 rounded-lg bg-[#FAF9F6] px-4 py-3 font-mono text-xs text-[#5B1735]">
              Suggested: GET /api/admin/users and GET /api/admin/users/:id
            </div>
          </>
        )}
      </div>
    </>
  );
}
