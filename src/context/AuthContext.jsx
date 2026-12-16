import { useEffect, useMemo, useState } from "react";
import { authService } from "../services/api.js";
import { AuthContext } from "./useAuth.js";

function readUser() {
  try {
    return JSON.parse(localStorage.getItem("ocai_user"));
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readUser);

  useEffect(() => {
    const clear = () => setUser(null);
    window.addEventListener("ocai:unauthorized", clear);
    return () => window.removeEventListener("ocai:unauthorized", clear);
  }, []);

  const persist = (response) => {
    console.log("Authentication response:", response);

    const data = response?.data ?? response;
    const payload = data?.data ?? data;

    const token = payload?.token || payload?.accessToken;
    const nextUser = payload?.user || payload;

    if (!token) {
      throw new Error(
        payload?.message || "Authentication token not received."
      );
    }

    localStorage.setItem("ocai_token", token);
    localStorage.setItem("ocai_user", JSON.stringify(nextUser));

    setUser(nextUser);

    return nextUser;
  };

  const value = useMemo(
    () => ({
      user,
      login: async (credentials) => persist(await authService.login(credentials)),
      register: async (details) => persist(await authService.register(details)),
      logout: () => {
        localStorage.removeItem("ocai_token");
        localStorage.removeItem("ocai_user");
        setUser(null);
      },
    }),
    [user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
