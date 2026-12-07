import type { Metadata } from "next";
import Image from "next/image";
import { campaignImage } from "@/lib/campaign";
import { Logo } from "@/components/brand/Wordmark";
import { LaunchForm } from "./LaunchForm";

export const metadata: Metadata = {
  title: { absolute: "MASAL — Opening soon" },
  description: "MASAL, premium European menswear from Amsterdam. Opening soon.",
  robots: { index: false, follow: false },
};

export default function LaunchPage() {
  const desktop = campaignImage("heroDesktop");
  const mobile = campaignImage("heroMobile");
  return (
    <section className="fixed inset-0 z-[90] overflow-y-auto bg-espresso text-white" aria-labelledby="launch-title">
      <Image src={desktop.src} alt="" fill preload sizes="100vw" className="hidden object-cover object-[60%_40%] md:block" />
      <Image src={mobile.src} alt="" fill sizes="100vw" className="object-cover object-[50%_30%] md:hidden" />
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(25,25,25,0.35)_0%,rgba(25,25,25,0.38)_45%,rgba(25,25,25,0.72)_100%)] md:bg-[linear-gradient(180deg,rgba(25,25,25,0.3)_0%,rgba(25,25,25,0.22)_45%,rgba(25,25,25,0.6)_100%)]" />
      <div className="relative flex min-h-full flex-col items-center justify-between px-6 py-12 text-center md:py-16">
        <Logo size="lg" className="rise text-white" />
        <div className="w-full max-w-sm">
          <p className="eyebrow rise mb-5 text-white/80" style={{ animationDelay: "150ms" }}>
            Amsterdam · Opening soon
          </p>
          <h1 id="launch-title" className="heading rise text-[clamp(1.5rem,3vw,2.4rem)]" style={{ animationDelay: "250ms" }}>
            The new standard of everyday elegance.
          </h1>
          <div className="rise mt-10" style={{ animationDelay: "400ms" }}>
            <LaunchForm />
          </div>
        </div>
        <p className="text-[11px] tracking-[0.14em] text-white/60">© MASAL · masalamsterdam.com</p>
      </div>
    </section>
  );
}
