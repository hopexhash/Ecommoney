/** Re-mounts on navigation: a soft, quick fade between pages. */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-transition">{children}</div>;
}
