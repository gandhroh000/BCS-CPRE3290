"use client";

import React, { createContext, useContext, useState } from "react";
import { useRouter } from "next/navigation";
import type { SessionUser, UserRole } from "@/lib/auth-shared";

interface SessionContextValue {
  user: SessionUser;
  switching: boolean;
  setSession: (next: SessionUser) => Promise<void>;
  switchRole: (role: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({
  initialUser,
  children,
}: {
  initialUser: SessionUser;
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<SessionUser>(initialUser);
  const [switching, setSwitching] = useState(false);
  const router = useRouter();

  async function setSession(next: SessionUser) {
    setSwitching(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: SessionUser };
        setUser(data.user);
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  }

  async function switchRole(role: UserRole) {
    setSwitching(true);
    try {
      const res = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role }),
      });
      if (res.ok) {
        const data = (await res.json()) as { user: SessionUser };
        setUser(data.user);
        router.refresh();
      }
    } finally {
      setSwitching(false);
    }
  }

  async function logout() {
    setSwitching(true);
    try {
      await fetch("/api/auth/session", { method: "DELETE" });
      setUser({ name: "Jane Doe", email: "jane.doe@bcs.org", role: "RESIDENT" });
      router.push("/login");
      router.refresh();
    } finally {
      setSwitching(false);
    }
  }

  return (
    <SessionContext.Provider value={{ user, switching, setSession, switchRole, logout }}>
      {children}
    </SessionContext.Provider>
  );
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession must be used inside SessionProvider");
  return ctx;
}
