import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface AuthStore {
  accessToken: string | null;
  refreshToken: string | null;
  permissions: string[];
  _isHydrating: boolean;
  setAccessToken: (accessToken: string) => void;
  setRefreshToken: (refreshToken: string) => void;
  setTokens: (accessToken: string, refreshToken: string) => void;
  setPermissions: (permissions: string[]) => void;
  logout: () => void;
  gotMe: boolean;
  setGotMe: (gotMe: boolean) => void;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      permissions: [],
      _isHydrating: true,
      gotMe: false,
      setAccessToken: (accessToken: string) => set({ accessToken }),
      setRefreshToken: (refreshToken: string) => set({ refreshToken }),
      setTokens: (accessToken: string, refreshToken: string) =>
        set({ accessToken, refreshToken }),
      setGotMe: (gotMe: boolean) => set({ gotMe }),
      setPermissions: (permissions: string[]) => set({ permissions }),
      logout: () =>
        set({ accessToken: null, refreshToken: null, permissions: [] }),
    }),
    {
      name: "auth",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        // permissions are NOT persisted for security
      }),
      onRehydrateStorage: () => {
        return (state, error) => {
          if (!error && state) {
            state._isHydrating = false;
          }
        };
      },
    }
  )
);
