/**
 * Accepted payment method marks (simplified monochrome badges). Which methods
 * actually appear at checkout is controlled in Shopify Payments / Stripe.
 */
const METHODS: { name: string; label: React.ReactNode }[] = [
  { name: "iDEAL", label: <span className="font-bold tracking-tight">iDEAL</span> },
  { name: "Visa", label: <span className="font-extrabold italic tracking-tight">VISA</span> },
  {
    name: "Mastercard",
    label: (
      <span className="flex items-center" aria-hidden="true">
        <span className="h-3 w-3 rounded-full bg-current opacity-80" />
        <span className="-ml-1.5 h-3 w-3 rounded-full bg-current opacity-45" />
      </span>
    ),
  },
  { name: "Apple Pay", label: <span className="font-semibold tracking-tight"> Pay</span> },
  { name: "Google Pay", label: <span className="font-semibold tracking-tight">G Pay</span> },
  { name: "PayPal", label: <span className="font-bold italic tracking-tight">PayPal</span> },
];

export function PaymentIcons({ className = "", tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <ul className={`flex flex-wrap items-center gap-1.5 ${className}`} aria-label="Accepted payment methods">
      {METHODS.map((m) => (
        <li
          key={m.name}
          title={m.name}
          className={`flex h-[24px] min-w-[38px] items-center justify-center rounded-[3px] border px-1.5 text-[9.5px] ${
            tone === "light" ? "border-ivory/25 text-ivory/80" : "border-line-strong text-espresso/80"
          }`}
        >
          <span className="sr-only">{m.name}</span>
          <span aria-hidden="true">{m.label}</span>
        </li>
      ))}
    </ul>
  );
}
