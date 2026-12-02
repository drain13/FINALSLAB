import { create } from "zustand";
import api from "../api/axios";
import { same } from "../lib/helpers";

const replace = (list, item) => list.map((x) => (same(x.id, item.id) ? item : x));

export const useDataStore = create((set) => ({
  rooms: [],
  promos: [],
  bookings: [],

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
  fetchBookings: async () => {
    const { data } = await api.get("/bookings");
    set({ bookings: data });
    return data;
  },

  createBooking: async (booking) => {
    const { data } = await api.post("/bookings", booking);
    set((s) => ({ bookings: [...s.bookings, data] }));
    return data;
  },
  updateBooking: async (booking) => {
    const { data } = await api.put(`/bookings/${booking.id}`, booking);
    set((s) => ({ bookings: replace(s.bookings, data) }));
    return data;
  },

  savePromo: async (promo) => {
    if (promo.id) {
      const { data } = await api.put(`/promos/${promo.id}`, promo);
      set((s) => ({ promos: replace(s.promos, data) }));
    } else {
      const { data } = await api.post("/promos", promo);
      set((s) => ({ promos: [...s.promos, data] }));
    }
  },
  deletePromo: async (id) => {
    await api.delete(`/promos/${id}`);
    set((s) => ({ promos: s.promos.filter((p) => !same(p.id, id)) }));
  },
}));
