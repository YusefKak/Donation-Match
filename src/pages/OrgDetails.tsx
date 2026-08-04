import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  MapPin,
  Phone,
  Clock,
  Globe,
  CheckCircle2,
  ArrowUpRight,
  Users,
} from "lucide-react";
import { MapView } from "../components/MapView";
import { EmptyState } from "../components/EmptyState";
import { getOrganizationById } from "../lib/dataService";
import type { Organization } from "../types";

export function OrgDetails() {
  const { id } = useParams<{ id: string }>();
  const [org, setOrg] = useState<Organization | null | undefined>(undefined);

  useEffect(() => {
    let active = true;
    setOrg(undefined);
    if (id) {
      getOrganizationById(id).then((o) => {
        if (active) setOrg(o ?? null);
      });
    }
    return () => {
      active = false;
    };
  }, [id]);

  if (org === undefined) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200 dark:bg-white/10" />
        <div className="mt-6 h-6 w-1/2 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
        <div className="mt-3 h-4 w-2/3 animate-pulse rounded bg-slate-200 dark:bg-white/10" />
      </div>
    );
  }

  if (org === null) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 sm:px-6">
        <EmptyState
          icon={<MapPin size={22} />}
          title="Organization not found"
          description="This organization may have been removed from the demo dataset."
          action={
            <Link to="/find" className="focus-ring rounded-full bg-[var(--color-ink)] px-5 py-2.5 text-sm font-semibold text-white dark:bg-white dark:text-[var(--color-ink)]">
              Back to Find Organizations
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="pb-20">
      {/* Banner */}
      <div
        className="relative h-56 sm:h-64"
        style={{
          background: `linear-gradient(135deg, ${org.photoGradient[0]}, ${org.photoGradient[1]})`,
        }}
      >
        <div className="absolute inset-0 bg-black/10" />
        <div className="relative mx-auto flex h-full max-w-4xl flex-col justify-end px-4 pb-6 sm:px-6">
          <Link
            to="/find"
            className="focus-ring mb-4 flex w-fit items-center gap-1.5 rounded-full bg-white/20 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur"
          >
            <ArrowLeft size={13} /> Back to results
          </Link>
          <motion.h1
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-3xl font-extrabold text-white drop-shadow sm:text-4xl"
          >
            {org.name}
          </motion.h1>
        </div>
      </div>

      <div className="mx-auto grid max-w-4xl gap-8 px-4 pt-8 sm:px-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="space-y-8">
          <section>
            <h2 className="font-display text-lg font-bold">Mission</h2>
            <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">{org.mission}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {org.specialties.map((s) => (
                <span
                  key={s}
                  className="rounded-full bg-[var(--color-blue-50)] px-3 py-1 text-xs font-medium text-[var(--color-blue-600)] dark:bg-white/5 dark:text-blue-300"
                >
                  {s}
                </span>
              ))}
            </div>
          </section>

          <section className="card-surface overflow-hidden rounded-3xl shadow-[var(--shadow-soft)]">
            <div className="h-64">
              <MapView organizations={[org]} center={{ lat: org.lat, lng: org.lng }} interactiveFallback={false} />
            </div>
          </section>

          <section>
            <h2 className="font-display text-lg font-bold">Donation instructions</h2>
            <p className="mt-2 leading-relaxed text-slate-600 dark:text-slate-300">
              {org.donationInstructions}
            </p>
            <p className="mt-4 text-[11px] font-semibold uppercase tracking-wide text-slate-400">
              Commonly accepted
            </p>
            <ul className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
              {org.commonlyAccepted.map((item) => (
                <li key={item} className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
                  <CheckCircle2 size={15} className="shrink-0 text-[var(--color-green-500)]" />
                  {item}
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Sidebar */}
        <aside className="space-y-4">
          <div className="card-surface rounded-3xl p-5 shadow-[var(--shadow-soft)]">
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-slate-400" />
                <span>
                  {org.address}, {org.city}, {org.state} {org.zip}
                </span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-slate-400" />
                <span>{org.phone}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Clock size={16} className="shrink-0 text-slate-400" />
                <span>{org.hours}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Globe size={16} className="shrink-0 text-slate-400" />
                <a href={org.website} target="_blank" rel="noreferrer" className="text-[var(--color-blue-600)] hover:underline dark:text-blue-300">
                  Visit website
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <Users size={16} className="shrink-0 text-slate-400" />
                <span>~{org.peopleHelpedPerYear.toLocaleString()} people helped / year</span>
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${org.lat},${org.lng}`}
                target="_blank"
                rel="noreferrer"
                className="focus-ring flex items-center justify-center gap-1.5 rounded-full bg-[var(--color-ink)] px-4 py-3 text-sm font-bold text-white transition-transform hover:scale-[1.02] dark:bg-white dark:text-[var(--color-ink)]"
              >
                Get Directions <ArrowUpRight size={14} />
              </a>
              <a
                href={org.website}
                target="_blank"
                rel="noreferrer"
                className="focus-ring flex items-center justify-center gap-1.5 rounded-full border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-300"
              >
                Visit Website
              </a>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
