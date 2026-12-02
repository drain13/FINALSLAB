
const images = {
  "Standard Queen": ["/rooms/standard-queen-1.jpg", "/rooms/standard-queen-2.jpg"],
  "Superior Twin": ["/rooms/superior-twin-1.jpg", "/rooms/superior-twin-2.jpg"],
  "Deluxe King Bay View": ["/rooms/deluxe-king-1.jpg", "/rooms/deluxe-king-2.jpg"],
  "Family Suite": ["/rooms/family-suite-1.jpg", "/rooms/family-suite-2.jpg"],
  "Junior Suite": ["/rooms/junior-suite-1.jpg", "/rooms/junior-suite-2.jpg"],
  "Presidential Suite": ["/rooms/presidential-1.jpg", "/rooms/presidential-2.jpg"],
};

export const imagesFor = (room) => images[room.name] || room.images || [];
