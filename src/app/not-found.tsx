import Link from "next/link";

export default function NotFound() {
  return (
    <section className="container-luxe pt-page flex min-h-[80svh] flex-col items-center justify-center pb-24 text-center">
      <p className="eyebrow text-muted">404</p>
      <h1 className="font-display mt-5 text-[clamp(2.6rem,5vw,4.4rem)]">This page could not be found</h1>
      <p className="mt-5 max-w-md text-[15px] text-muted">The page may have moved, or the link may be incorrect.</p>
      <div className="mt-10 flex flex-wrap justify-center gap-3">
        <Link href="/collections/all" className="btn btn-primary">Shop the collection</Link>
        <Link href="/" className="btn btn-outline">Return home</Link>
      </div>
    </section>
  );
}
