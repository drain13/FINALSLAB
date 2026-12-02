import api from "./axios";

const rooms = [
  { name: "Standard Queen", type: "Standard", price: 2800, capacity: 2, size: 22, bed: "1 Queen bed", view: "Garden view", amenities: ["Air conditioning", "Wi-Fi", "Cable TV", "Private bathroom"], description: "A quiet, efficient room for short stays and solo travelers." },
  { name: "Superior Twin", type: "Standard", price: 3500, capacity: 3, size: 26, bed: "2 Single beds + 1 extra", view: "Pool view", amenities: ["Air conditioning", "Wi-Fi", "Mini fridge", "Work desk"], description: "Two twin beds and room for a third guest, close to the pool." },
  { name: "Deluxe King Bay View", type: "Deluxe", price: 4800, capacity: 3, size: 34, bed: "1 King bed", view: "Bay view", amenities: ["Balcony", "Wi-Fi", "Coffee maker", "Bathtub", "Smart TV"], description: "A corner room with a private balcony facing the bay." },
  { name: "Family Suite", type: "Suite", price: 6800, capacity: 5, size: 48, bed: "1 King + 2 Single beds", view: "Garden view", amenities: ["Living area", "Kitchenette", "Wi-Fi", "2 bathrooms", "Smart TV"], description: "Separate sleeping and living areas for families and small groups." },
  { name: "Junior Suite", type: "Suite", price: 7500, capacity: 3, size: 42, bed: "1 King bed", view: "Bay view", amenities: ["Lounge area", "Balcony", "Bathtub", "Wi-Fi", "Minibar"], description: "Extra space and a lounge corner for longer, slower stays." },
  { name: "Presidential Suite", type: "Premium", price: 12500, capacity: 6, size: 90, bed: "2 King beds + sofa bed", view: "Panoramic bay view", amenities: ["Private terrace", "Dining area", "Butler service", "Jacuzzi", "Wi-Fi"], description: "The top floor of the hotel, with a terrace over the whole bay." },
];

export const adminAccount = {
  name: "PalKu Admin",
  email: "Admin",
  password: "Admin123",
  phone: "09170000000",
  role: "admin",
};

let ran = false;

export async function ensureSeed() {
  if (ran) return;
  ran = true;
  try {
    let { data: roomList } = await api.get("/rooms");
    if (!roomList.length) {
      roomList = [];
      for (const r of rooms) roomList.push((await api.post("/rooms", r)).data);
    }
    const { data: promoList } = await api.get("/promos");
    if (!promoList.length) {
      const byName = (n) => roomList.find((r) => r.name === n)?.id ?? "all";
      const starter = [
        { title: "Weekday Escape", roomId: byName("Standard Queen"), discount: 15, description: "Save on Monday to Thursday stays.", active: true },
        { title: "Bay View Upgrade", roomId: byName("Deluxe King Bay View"), discount: 20, description: "Wake up to the bay for less.", active: true },
        { title: "Family Weekend", roomId: byName("Family Suite"), discount: 25, description: "Bring everyone. Breakfast for 4 included.", active: true },
        { title: "Member Welcome", roomId: "all", discount: 5, description: "A small thank-you on every room.", active: true },
      ];
      for (const p of starter) await api.post("/promos", p);
    }
    const { data: users } = await api.get("/users");
    if (!users.some((u) => u.role === "admin")) await api.post("/users", adminAccount);
  } catch (e) {
    ran = false;
    throw e;
  }
}
