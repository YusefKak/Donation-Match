import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { ArrowRight, MessageSquare, Sparkles, Truck, MapPinned } from "lucide-react";
import { MapView } from "../components/MapView";
import { MatchRing } from "../components/MatchRing";
import { CATEGORY_META, type DonationCategory } from "../types";
import { organizations } from "../data/organizations";

const PREVIEW_CATEGORIES: DonationCategory[] = ["clothing", "blankets", "hygiene"];

const STEPS = [
  {
    n: "01",
    icon: MessageSquare,
    title: "Describe what you're giving away",
    body: "Tell us what you have in plain language, or tap a few categories — winter jackets, canned food, an old dog crate.",
  },
  {
    n: "02",
    icon: Sparkles,
    title: "We match it to real local need",
    body: "Our matching engine scores every nearby organization on category fit and specialty, not just distance.",
  },
  {
    n: "03",
    icon: Truck,
    title: "Drop it where it's actually needed",
    body: "Get directions, drop-off hours, and instructions for your top match in one tap.",
  },
];

export function Home() {
  const previewOrgs = organizations.slice(0, 6);
  const center = { lat: 37.5483, lng: -121.989 };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-grid">
        <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-[var(--color-blue-400)]/20 blur-3xl" />
        <div className="pointer-events-none absolute -right-24 top-40 h-80 w-80 rounded-full bg-[var(--color-green-400)]/20 blur-3xl" />

        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 pb-20 pt-16 sm:px-6 sm:pt-24 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:pb-28">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/70 px-3 py-1 text-xs font-semibold text-[var(--color-blue-600)] shadow-sm ring-1 ring-black/5 dark:bg-white/5 dark:text-blue-300 dark:ring-white/10">
              <Sparkles size={12} /> AI-matched giving
            </span>
            <h1 className="font-display mt-5 text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Donate smarter.
              <br />
              Make every donation{" "}
              <span className="bg-gradient-to-r from-[var(--color-blue-500)] to-[var(--color-green-500)] bg-clip-text text-transparent">
                count.
              </span>
            </h1>
            <p className="mt-5 max-w-lg text-lg text-slate-600 dark:text-slate-300">
              Find local nonprofits that best match the items you want to donate — ranked by
              what they actually need, not just what's nearby.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/find"
                className="focus-ring group flex items-center gap-2 rounded-full bg-[var(--color-ink)] px-6 py-3.5 text-sm font-semibold text-white transition-transform hover:scale-[1.03] dark:bg-white dark:text-[var(--color-ink)]"
              >
                Find Organizations
                <ArrowRight size={15} className="transition-transform group-hover:translate-x-0.5" />
              </Link>
              <a
                href="#how-it-works"
                className="focus-ring rounded-full border border-slate-300 px-6 py-3.5 text-sm font-semibold text-slate-700 hover:border-slate-400 dark:border-white/15 dark:text-slate-200"
              >
                Learn More
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-sm text-slate-500 dark:text-slate-400">
              <div>
                <span className="font-display block text-2xl font-bold text-[var(--color-ink)] dark:text-white">
                  {organizations.length}
                </span>
                Local organizations
              </div>
              <div>
                <span className="font-display block text-2xl font-bold text-[var(--color-ink)] dark:text-white">
                  {CATEGORY_META ? Object.keys(CATEGORY_META).length : 8}
                </span>
                Donation categories
              </div>
              <div>
                <span className="font-display block text-2xl font-bold text-[var(--color-ink)] dark:text-white">
                  {(
                    organizations.reduce((sum, o) => sum + o.peopleHelpedPerYear, 0) / 1000
                  ).toFixed(1)}
                  k+
                </span>
                People helped / yr
              </div>
            </div>
          </motion.div>

          {/* Live match preview mockup — signature element */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.15 }}
            className="relative mx-auto w-full max-w-sm"
          >
            <div className="card-surface rounded-3xl p-5 shadow-[var(--shadow-soft-lg)]">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                You're donating
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {PREVIEW_CATEGORIES.map((c) => (
                  <span
                    key={c}
                    className="rounded-full bg-[var(--color-blue-50)] px-2.5 py-1 text-xs font-medium text-[var(--color-blue-600)] dark:bg-white/10 dark:text-blue-300"
                  >
                    {CATEGORY_META[c].emoji} {CATEGORY_META[c].label}
                  </span>
                ))}
              </div>

              <div className="my-4 flex items-center gap-2">
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-white/20" />
                <Sparkles size={13} className="text-[var(--color-green-500)]" />
                <div className="h-px flex-1 bg-gradient-to-r from-transparent via-slate-300 to-transparent dark:via-white/20" />
              </div>

              <div className="flex items-center gap-3 rounded-2xl bg-[var(--color-paper-2)] p-3 dark:bg-white/5">
                <div
                  className="h-11 w-11 shrink-0 rounded-xl"
                  style={{
                    background: `linear-gradient(135deg, ${organizations[0].photoGradient[0]}, ${organizations[0].photoGradient[1]})`,
                  }}
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold">{organizations[0].name}</p>
                  <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                    {organizations[0].city}, {organizations[0].state} · 1.4 mi
                  </p>
                </div>
                <MatchRing score={97} size={52} strokeWidth={5} />
              </div>
              <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                Accepts clothing, blankets &amp; hygiene kits directly — the closest strong fit
                for what you're giving away.
              </p>
            </div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              className="glass absolute -right-4 -top-4 rounded-2xl px-3 py-2 text-xs font-semibold shadow-[var(--shadow-soft)] sm:-right-8"
            >
              5 matches found
            </motion.div>
          </motion.div>
        </div>

        {/* Interactive map preview */}
        <div className="relative mx-auto max-w-6xl px-4 pb-20 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.5 }}
            className="card-surface overflow-hidden rounded-3xl shadow-[var(--shadow-soft-lg)]"
          >
            <div className="flex items-center justify-between border-b border-black/[0.04] px-5 py-3 dark:border-white/[0.06]">
              <p className="flex items-center gap-2 text-sm font-semibold">
                <MapPinned size={15} className="text-[var(--color-blue-500)]" />
                Organizations near Fremont, CA
              </p>
              <Link to="/find" className="text-xs font-semibold text-[var(--color-blue-600)] hover:underline dark:text-blue-300">
                Open full map →
              </Link>
            </div>
            <div className="h-72 sm:h-96">
              <MapView organizations={previewOrgs} center={center} interactiveFallback={false} />
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mx-auto max-w-xl text-center"
        >
          <h2 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
            How DonationMatch works
          </h2>
          <p className="mt-3 text-slate-500 dark:text-slate-400">
            Three steps between the items sitting in your closet and the people who need them.
          </p>
        </motion.div>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="card-surface relative rounded-3xl p-6 shadow-[var(--shadow-soft)]"
            >
              <span className="font-display text-4xl font-extrabold text-slate-100 dark:text-white/10">
                {step.n}
              </span>
              <div className="-mt-6 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--color-blue-500)] to-[var(--color-green-500)] text-white shadow-[var(--shadow-soft)]">
                <step.icon size={18} />
              </div>
              <h3 className="font-display mt-4 text-lg font-bold">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                {step.body}
              </p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Categories strip */}
      <section className="bg-[var(--color-paper-2)] py-20 dark:bg-white/[0.02]">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <h2 className="font-display text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Whatever you're giving away, there's a match
          </h2>
          <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(Object.keys(CATEGORY_META) as DonationCategory[]).map((cat, i) => (
              <motion.div
                key={cat}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: i * 0.04 }}
                whileHover={{ y: -4 }}
                className="card-surface flex flex-col items-center gap-2 rounded-2xl p-5 text-center shadow-[var(--shadow-soft)]"
              >
                <span className="text-3xl">{CATEGORY_META[cat].emoji}</span>
                <span className="text-sm font-semibold">{CATEGORY_META[cat].label}</span>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[var(--color-blue-600)] to-[var(--color-green-600)] px-6 py-14 text-center text-white shadow-[var(--shadow-soft-lg)] sm:px-12"
        >
          <div className="pointer-events-none absolute inset-0 bg-grid opacity-10" />
          <h2 className="font-display relative text-3xl font-bold sm:text-4xl">
            Ready to donate with purpose?
          </h2>
          <p className="relative mx-auto mt-3 max-w-md text-white/85">
            Tell us what you have — we'll tell you exactly who needs it most.
          </p>
          <Link
            to="/find"
            className="focus-ring relative mt-7 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-[var(--color-blue-700)] transition-transform hover:scale-[1.03]"
          >
            Find Organizations <ArrowRight size={15} />
          </Link>
        </motion.div>
      </section>
    </div>
  );
}
