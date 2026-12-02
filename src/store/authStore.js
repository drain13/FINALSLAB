import { create } from "zustand";
import { persist } from "zustand/middleware";

export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      login: (user) => set({ user }),
      updateUser: (user) => set({ user }),
      logout: () => set({ user: null }),
    }),
    { name: "palku-auth" }
  )
);
