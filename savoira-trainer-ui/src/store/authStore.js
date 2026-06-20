import { create } from "zustand";
import {
  refreshToken as refreshTokenRequest,
  logout as logoutRequest
} from "../api/auth";

export const useAuthStore = create((set, get) => ({
  accessToken: localStorage.getItem("accessToken"),
  refreshToken: localStorage.getItem("refreshToken"),
  trainer: null,
  isAuthenticated: Boolean(
    localStorage.getItem("accessToken") &&
      localStorage.getItem("refreshToken")
  ),

  login: (
    accessToken,
    refreshToken,
    trainer = null
  ) => {
    localStorage.setItem(
      "accessToken",
      accessToken
    );

    localStorage.setItem(
      "refreshToken",
      refreshToken
    );

    set({
      accessToken,
      refreshToken,
      trainer,
      isAuthenticated: true
    });
  },

  setTrainer: (trainer) => set({ trainer }),

  setTokens: (accessToken, refreshToken) => {
    localStorage.setItem(
      "accessToken",
      accessToken
    );

    localStorage.setItem(
      "refreshToken",
      refreshToken
    );

    set({
      accessToken,
      refreshToken,
      isAuthenticated: true
    });
  },

  refreshAccessToken: async () => {
    const refreshToken = get().refreshToken;

    if (!refreshToken) {
      throw new Error("No refresh token available");
    }

    const data = await refreshTokenRequest(refreshToken);

    get().setTokens(
      data.access_token,
      data.refresh_token
    );

    return data.access_token;
  },

  logout: async () => {
    const refreshToken = get().refreshToken;

    try {
      if (refreshToken) {
        await logoutRequest(refreshToken);
      }
    } finally {
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");

      set({
        accessToken: null,
        refreshToken: null,
        trainer: null,
        isAuthenticated: false
      });
    }
  }
}));