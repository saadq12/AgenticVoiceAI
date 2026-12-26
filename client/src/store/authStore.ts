import { create } from "zustand";
import api from "../services/api";

interface User {
  id: string;
  name: string;
  email: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  register: (data: { name: string; email: string; password: string }) => Promise<void>;
  login: (data: { email: string; password: string }) => Promise<void>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: true,

  register: async (data) => {
    await api.post("/auth/register", data);
    await api.post("/auth/login", {
      email: data.email,
      password: data.password
    }).then(({ data }) => {
      localStorage.setItem("nova_access_token", data.accessToken);
      set({ user: data.user });
    });
  },

  login: async (data) => {
    const { data: result } = await api.post("/auth/login", data);
    localStorage.setItem("nova_access_token", result.accessToken);
    set({ user: result.user });
  },

  logout: async () => {
    await api.post("/auth/logout");
    localStorage.removeItem("nova_access_token");
    set({ user: null });
  },

  loadUser: async () => {
    try {
      let token = localStorage.getItem("nova_access_token");

      if (!token) {
        const { data } = await api.post("/auth/refresh");
        token = data.accessToken;
        if (!token) throw new Error("Access token missing");
        localStorage.setItem("nova_access_token", token);
      }

      const { data } = await api.get("/auth/me");
      set({ user: data.user });
    } catch {
      localStorage.removeItem("nova_access_token");
      set({ user: null });
    } finally {
      set({ loading: false });
    }
  }
}));
