export default function Contact() {
  const rows = [
    ["Address", "12 Bayview Road, General Trias, Cavite, Philippines"],
    ["Phone", "(046) 555-0142"],
    ["Mobile", "0917 000 0142"],
    ["Email", "reservations@palkuhotel.com"],
    ["Front desk", "Open 24 hours"],
    ["Check-in / out", "Check-in from 2:00 PM. Check-out by 12:00 NN."],
  ];
  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="font-display text-3xl font-bold">Contact PalKu Hotel</h1>
      <p className="mt-2 text-ink/75">Questions about a room or a reservation? Reach the front desk any time.</p>
      <dl className="card mt-6 divide-y divide-line">
        {rows.map(([k, v]) => (
          <div key={k} className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="text-sm text-ink/60">{k}</dt>
            <dd className="sm:col-span-2">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
