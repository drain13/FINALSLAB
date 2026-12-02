[README.md](https://github.com/user-attachments/files/35722848/README.md)
# PalKu Hotel

Public, read-only hotel site: promo deals, room list with discounted prices, and contact page.

```
npm install
npm run api   # json-server on http://localhost:3001 (serves db.json)
npm run dev   # Vite dev server
```

Set `VITE_API_URL` to point at a different API. If the API starts with empty
rooms/promos, the app re-seeds them on load (`src/api/seed.js`).
