import { Heart } from "lucide-react";

export function Footer() {
  return (
    <footer className="border-t border-black/[0.04] py-10 dark:border-white/[0.06]">
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-4 px-4 text-center sm:flex-row sm:justify-between sm:text-left">
        <div className="flex items-center gap-2 text-sm text-slate-500 dark:text-slate-400">
          <Heart size={14} className="text-[var(--color-green-500)]" fill="currentColor" strokeWidth={0} />
          <span>Built for the Tech for Humanity Hackathon · Demo data only</span>
        </div>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          © {new Date().getFullYear()} DonationMatch. Not affiliated with any real organization listed.
        </p>
      </div>
    </footer>
  );
}
