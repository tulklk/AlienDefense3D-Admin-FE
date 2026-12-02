"use client";
import { QueryClient, QueryClientProvider, useQuery, useQueryClient } from "@tanstack/react-query";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { api, request } from "@/lib/api/client";
import { ApiError } from "@/lib/api/http";
import type { SessionInfo } from "@/lib/api/types";

const Context = createContext<(SessionInfo & { logout: () => Promise<void> }) | null>(null);
function clearOperation() {
  try {
    sessionStorage.removeItem("alien-pending-mail");
  } catch {
    /* Browser storage can be disabled. */
  }
}
function Session({ initial, children }: { initial: SessionInfo; children: ReactNode }) {
  const client = useQueryClient();
  const { data } = useQuery({
    queryKey: ["session"],
    queryFn: ({ signal }) => api.session(signal),
    initialData: initial,
    staleTime: 30000,
    refetchInterval: 60000,
    retry: false,
  });
  useEffect(() => {
    const expired = () => {
      clearOperation();
      client.clear();
      window.location.replace("/login?expired=1");
    };
    window.addEventListener("admin-session-expired", expired);
    return () => window.removeEventListener("admin-session-expired", expired);
  }, [client]);
  async function logout() {
    await request("auth/logout", { method: "POST", csrf: data.csrf });
    clearOperation();
    client.clear();
    window.location.replace("/login");
  }
  return <Context.Provider value={{ ...data, logout }}>{children}</Context.Provider>;
}
export function AdminProvider({
  initial,
  children,
}: {
  initial: SessionInfo;
  children: ReactNode;
}) {
  const [client] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 20000,
            retry: (count, error) =>
              count < 1 && (!(error instanceof ApiError) || error.status >= 500),
          },
          mutations: { retry: false, networkMode: "always" },
        },
      }),
  );
  return (
    <QueryClientProvider client={client}>
      <Session initial={initial}>{children}</Session>
    </QueryClientProvider>
  );
}
export function useAdmin() {
  const value = useContext(Context);
  if (!value) throw new Error("Admin provider is missing.");
  return value;
}
