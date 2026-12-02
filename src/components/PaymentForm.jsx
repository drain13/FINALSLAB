import Field from "./Field";

export default function PaymentForm({ method, setMethod, card, setCard, wallet, setWallet, errors }) {
  const cls = (k) => `input ${errors[k] ? "input-error" : ""}`;
  return (
    <fieldset className="space-y-4">
      <legend className="font-display text-lg font-bold">Payment</legend>
      <div className="flex gap-2">
        {[["card", "Credit / debit card"], ["ewallet", "E-wallet"]].map(([v, l]) => (
          <button type="button" key={v} onClick={() => setMethod(v)} aria-pressed={method === v}
            className={`rounded-md border px-3 py-2 text-sm ${method === v ? "border-sea bg-sea text-white" : "border-line hover:bg-mist"}`}>{l}</button>
        ))}
      </div>

      {method === "card" ? (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <Field label="Card number" error={errors.cardNumber}>
              <input className={cls("cardNumber")} inputMode="numeric" maxLength={19} placeholder="1234 5678 9012 3456" value={card.number}
                onChange={(e) => setCard({ ...card, number: e.target.value.replace(/[^\d ]/g, "") })} />
            </Field>
          </div>
          <div className="sm:col-span-2">
            <Field label="Name on card" error={errors.cardName}>
              <input className={cls("cardName")} value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value })} />
            </Field>
          </div>
          <Field label="Expiry" error={errors.cardExpiry}>
            <input className={cls("cardExpiry")} placeholder="MM/YY" maxLength={5} value={card.expiry} onChange={(e) => setCard({ ...card, expiry: e.target.value })} />
          </Field>
          <Field label="CVV" error={errors.cardCvv}>
            <input className={cls("cardCvv")} inputMode="numeric" maxLength={4} type="password" value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, "") })} />
          </Field>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Provider">
            <select className="input" value={wallet.provider} onChange={(e) => setWallet({ ...wallet, provider: e.target.value })}>
              <option>GCash</option><option>Maya</option><option>GrabPay</option>
            </select>
          </Field>
          <Field label="Wallet mobile number" error={errors.walletNumber}>
            <input className={cls("walletNumber")} inputMode="numeric" maxLength={11} placeholder="09171234567" value={wallet.number}
              onChange={(e) => setWallet({ ...wallet, number: e.target.value.replace(/\D/g, "") })} />
          </Field>
        </div>
      )}
      <p className="text-xs text-ink/60">This is a school project. No real payment is processed, and only the last 4 digits are saved.</p>
    </fieldset>
  );
}
