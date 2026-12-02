import api from "./axios";

const rooms = [
  { name: "Standard Queen", type: "Standard", price: 2800, capacity: 2, size: 22, bed: "1 Queen bed", view: "Garden view", amenities: ["Air conditioning", "Wi-Fi", "Cable TV", "Private bathroom"], description: "A quiet, efficient room for short stays and solo travelers." },
  { name: "Superior Twin", type: "Standard", price: 3500, capacity: 3, size: 26, bed: "2 Single beds + 1 extra", view: "Pool view", amenities: ["Air conditioning", "Wi-Fi", "Mini fridge", "Work desk"], description: "Two twin beds and room for a third guest, close to the pool." },
  { name: "Deluxe King Bay View", type: "Deluxe", price: 4800, capacity: 3, size: 34, bed: "1 King bed", view: "Bay view", amenities: ["Balcony", "Wi-Fi", "Coffee maker", "Bathtub", "Smart TV"], description: "A corner room with a private balcony facing the bay." },
  { name: "Family Suite", type: "Suite", price: 6800, capacity: 5, size: 48, bed: "1 King + 2 Single beds", view: "Garden view", amenities: ["Living area", "Kitchenette", "Wi-Fi", "2 bathrooms", "Smart TV"], description: "Separate sleeping and living areas for families and small groups." },
  { name: "Junior Suite", type: "Suite", price: 7500, capacity: 3, size: 42, bed: "1 King bed", view: "Bay view", amenities: ["Lounge area", "Balcony", "Bathtub", "Wi-Fi", "Minibar"], description: "Extra space and a lounge corner for longer, slower stays." },
  { name: "Presidential Suite", type: "Premium", price: 12500, capacity: 6, size: 90, bed: "2 King beds + sofa bed", view: "Panoramic bay view", amenities: ["Private terrace", "Dining area", "Butler service", "Jacuzzi", "Wi-Fi"], description: "The top floor of the hotel, with a terrace over the whole bay." },
];
