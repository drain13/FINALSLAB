import { create } from "zustand";
import api from "../api/axios";

export const useDataStore = create((set) => ({
  rooms: [],
  promos: [],

  fetchRooms: async () => {
    const { data } = await api.get("/rooms");
    set({ rooms: data });
    return data;
  },
  fetchPromos: async () => {
    const { data } = await api.get("/promos");
    set({ promos: data });
    return data;
  },
}));
