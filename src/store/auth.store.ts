import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { UserAccount, UserRole } from "@/types/domain";
import { SEED_USER_ACCOUNTS } from "@/repositories/seed.repository";

interface AuthResult {
  user: UserAccount | null;
  error?: string;
}

interface AuthState {
  currentUser: UserAccount | null;
  initialized: boolean;

  // Actions backed by /api/auth/* (Supabase PostgreSQL + HttpOnly signed cookie)
  hydrateSession: () => Promise<void>;
  loginAsDemo: (role: UserRole) => Promise<UserAccount>;
  loginWithCredentials: (email: string, password: string) => Promise<AuthResult>;
  registerAccount: (input: {
    name: string;
    email: string;
    password: string;
    role: UserRole;
    acceptedTerms: boolean;
  }) => Promise<AuthResult>;
  linkWorkshopToCurrentAccount: (workshopId: string) => void;
  logout: () => Promise<void>;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      currentUser: SEED_USER_ACCOUNTS[0],
      initialized: false,

      hydrateSession: async () => {
        try {
          const res = await fetch("/api/auth", { cache: "no-store" });
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              set({ currentUser: data.user, initialized: true });
              return;
            }
          }
          set({ initialized: true });
        } catch {
          set({ initialized: true });
        }
      },

      loginAsDemo: async (role: UserRole) => {
        try {
          const res = await fetch("/api/auth/demo", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role }),
          });
          if (res.ok) {
            const data = await res.json();
            if (data.user) {
              set({ currentUser: data.user });
              return data.user;
            }
          }
        } catch {
          // Fallback to seed demo user if offline
        }
        const fallback =
          SEED_USER_ACCOUNTS.find((a) => a.role === role) || SEED_USER_ACCOUNTS[0];
        set({ currentUser: fallback });
        return fallback;
      },

      loginWithCredentials: async (email: string, password: string) => {
        try {
          const res = await fetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password }),
          });
          const data = await res.json();
          if (!res.ok) {
            return { user: null, error: data.error || "Credenciales inválidas." };
          }
          set({ currentUser: data.user });
          return { user: data.user };
        } catch {
          return { user: null, error: "Error de conexión con el servidor." };
        }
      },

      registerAccount: async (input) => {
        try {
          const res = await fetch("/api/auth/register", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(input),
          });
          const data = await res.json();
          if (!res.ok) {
            return { user: null, error: data.error || "No se pudo crear la cuenta." };
          }
          set({ currentUser: data.user });
          return { user: data.user };
        } catch {
          return { user: null, error: "Error de conexión con el servidor." };
        }
      },

      linkWorkshopToCurrentAccount: (workshopId: string) => {
        const { currentUser } = get();
        if (!currentUser) return;
        set({
          currentUser: {
            ...currentUser,
            workshopId,
          },
        });
      },

      logout: async () => {
        try {
          await fetch("/api/auth", { method: "DELETE" });
        } catch {
          // Ignore
        }
        set({ currentUser: null });
      },
    }),
    {
      name: "techrelife_auth_v2",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ currentUser: state.currentUser }),
    }
  )
);
