import { motion } from "framer-motion";
import { ArrowUpRight, MapPin, ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { MatchRing } from "./MatchRing";
import { CATEGORY_META } from "../types";
import type { MatchResult } from "../types";

interface OrgCardProps {
  match: MatchResult;
  index: number;
}

export function OrgCard({ match, index }: OrgCardProps) {
  const { organization, score, distanceMiles, explanation, matchedCategories } = match;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-40px" }}
      transition={{ duration: 0.45, delay: Math.min(index * 0.06, 0.3) }}
      whileHover={{ y: -4 }}
      className="card-surface group flex flex-col gap-4 rounded-3xl p-5 shadow-[var(--shadow-soft)] transition-shadow hover:shadow-[var(--shadow-soft-lg)] sm:p-6"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <div
            className="mt-0.5 h-10 w-10 shrink-0 rounded-xl"
            style={{
              background: `linear-gradient(135deg, ${organization.photoGradient[0]}, ${organization.photoGradient[1]})`,
            }}
          />
          <div>
            <h3 className="font-display text-base font-bold leading-tight sm:text-lg">
              {organization.name}
            </h3>
            <p className="mt-0.5 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <MapPin size={12} /> {organization.city}, {organization.state} ·{" "}
              {distanceMiles.toFixed(1)} mi
            </p>
          </div>
        </div>
        <MatchRing score={score} size={56} strokeWidth={5} />
      </div>

      <div className="flex flex-wrap gap-1.5">
        {organization.specialties.slice(0, 3).map((s) => (
          <span
            key={s}
            className="rounded-full bg-[var(--color-blue-50)] px-2.5 py-1 text-[11px] font-medium text-[var(--color-blue-600)] dark:bg-white/5 dark:text-blue-300"
          >
            {s}
          </span>
        ))}
      </div>

      <div>
        <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
          Commonly accepted
        </p>
        <div className="mt-1.5 flex flex-wrap gap-1.5">
          {organization.acceptedCategories.map((c) => {
            const isMatch = matchedCategories.includes(c);
            return (
              <span
                key={c}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium ${
                  isMatch
                    ? "bg-[var(--color-green-500)]/10 text-[var(--color-green-600)] dark:text-green-300"
                    : "bg-slate-100 text-slate-500 dark:bg-white/5 dark:text-slate-400"
                }`}
              >
                {CATEGORY_META[c].emoji} {CATEGORY_META[c].label}
              </span>
            );
          })}
        </div>
      </div>

      <p className="rounded-2xl bg-[var(--color-paper-2)] p-3 text-sm leading-relaxed text-slate-600 dark:bg-white/5 dark:text-slate-300">
        {explanation}
      </p>

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-1">
        <a
          href={`https://www.google.com/maps/dir/?api=1&destination=${organization.lat},${organization.lng}`}
          target="_blank"
          rel="noreferrer"
          className="focus-ring flex items-center gap-1.5 rounded-full bg-[var(--color-ink)] px-4 py-2 text-xs font-semibold text-white transition-transform hover:scale-[1.03] dark:bg-white dark:text-[var(--color-ink)]"
        >
          Directions <ArrowUpRight size={13} />
        </a>
        <a
          href={organization.website}
          target="_blank"
          rel="noreferrer"
          className="focus-ring flex items-center gap-1.5 rounded-full border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-300"
        >
          Website <ExternalLink size={12} />
        </a>
        <Link
          to={`/organizations/${organization.id}`}
          className="focus-ring ml-auto flex items-center gap-1 rounded-full px-3 py-2 text-xs font-semibold text-[var(--color-blue-600)] hover:underline dark:text-blue-300"
        >
          View details
        </Link>
      </div>
    </motion.article>
  );
}
