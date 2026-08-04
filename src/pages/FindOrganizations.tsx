import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Locate, Search, Sparkles, SlidersHorizontal, PackageSearch } from "lucide-react";
import { CategoryCard } from "../components/CategoryCard";
import { OrgCard } from "../components/OrgCard";
import { OrgCardSkeleton } from "../components/Skeletons";
import { EmptyState } from "../components/EmptyState";
import { MapView } from "../components/MapView";
import {
  lookupZip,
  geocodeZip,
  getCurrentPosition,
  distanceMiles,
} from "../lib/geo";
import { extractCategories, explainMatch } from "../lib/gemini";
import { scoreOrganization } from "../lib/matching";
import { useToast } from "../hooks/useToast";
import { findNearbyOrganizations } from "../lib/openStreetMap";
import type { Organization } from "../types";
import {
  CATEGORY_META,
  type DonationCategory,
  type MatchResult,
} from "../types";


const ALL_CATEGORIES = Object.keys(CATEGORY_META) as DonationCategory[];
type SortMode = "match" | "distance";

export function FindOrganizations() {
  const { push } = useToast();
  const [organizations, setOrganizations] =
  useState<Organization[]>([]);
  const [zip, setZip] = useState("");
  const [center, setCenter] = useState(lookupZip("94538"));
  const [locating, setLocating] = useState(false);

  const [selectedCategories, setSelectedCategories] = useState<DonationCategory[]>([]);
  const [itemsText, setItemsText] = useState("");

  const [matches, setMatches] = useState<MatchResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  const [query, setQuery] = useState("");
  const [filterCategory, setFilterCategory] = useState<DonationCategory | "all">("all");
  const [sortMode, setSortMode] = useState<SortMode>("match");
  const [showAll, setShowAll] = useState(false);
  const [selectedOrgId, setSelectedOrgId] = useState<string | undefined>();

  function toggleCategory(cat: DonationCategory) {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  }

  async function handleZipSearch() {
  const cleanedZip = zip.trim();

  if (!/^\d{5}$/.test(cleanedZip)) {
    push({
      title: "Enter a valid ZIP code",
      description: "Enter 5 digits, such as 92704.",
      variant: "error",
    });
    return;
  }

  setLocating(true);

  try {
    const location = await geocodeZip(cleanedZip);

    setCenter(location);
    setMatches(null);
    setHasSearched(false);

    push({
      title: "Location updated",
      description: `Searching near ${location.label}.`,
      variant: "success",
    });
  } catch (error) {
    push({
      title: "ZIP code not found",
      description:
        error instanceof Error
          ? error.message
          : "Try another ZIP code.",
      variant: "error",
    });
  } finally {
    setLocating(false);
  }
}

async function handleUseCurrentLocation() {
  setLocating(true);

  try {
    const loc = await getCurrentPosition();
    setCenter(loc);
    setZip("");

    push({
      title: "Location updated",
      description: "Using your current location.",
      variant: "success",
    });
  } catch {
    push({
      title: "Couldn't get your location",
      description: "Check browser permissions, or search by ZIP instead.",
      variant: "error",
    });
  } finally {
    setLocating(false);
  }
}

  async function handleFindMatch() {
    const liveOrganizations =
  await findNearbyOrganizations(
    center.lat,
    center.lng
  );

setOrganizations(liveOrganizations);
    if (selectedCategories.length === 0 && !itemsText.trim()) {
      push({
        title: "Tell us what you're donating",
        description: "Pick a category or describe your items first.",
        variant: "info",
      });
      return;
    }

    setLoading(true);
    setHasSearched(true);
    setShowAll(false);
    try {
      const extracted = itemsText.trim()
        ? await extractCategories(itemsText)
        : { categories: [], rawItems: [] };

      const userCategories = Array.from(
        new Set([...selectedCategories, ...extracted.categories])
      );

const scored = liveOrganizations.map((org) => {        const dist = distanceMiles(center, org);
        const { score, matchedCategories } = scoreOrganization(org, userCategories, dist);
        return { org, dist, score, matchedCategories };
      });

      scored.sort((a, b) => b.score - a.score);
      const top = scored.slice(0, 8);

      const withExplanations = await Promise.all(
        top.map(async (item) => ({
          organization: item.org,
          score: item.score,
          distanceMiles: item.dist,
          matchedCategories: item.matchedCategories,
          explanation: await explainMatch(
            itemsText || userCategories.join(", "),
            item.org,
            item.matchedCategories,
            item.dist,
            item.score
          ),
        }))
      );

      setMatches(withExplanations);
      push({
        title: `Found ${withExplanations.length} matches`,
        description: `Near ${center.label}.`,
        variant: "success",
      });
    } finally {
      setLoading(false);
    }
  }

  const displayedMatches = useMemo(() => {
    if (!matches) return [];
    let list = matches;
    if (filterCategory !== "all") {
      list = list.filter((m) => m.organization.acceptedCategories.includes(filterCategory));
    }
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter((m) => m.organization.name.toLowerCase().includes(q));
    }
    list = [...list].sort((a, b) =>
      sortMode === "match" ? b.score - a.score : a.distanceMiles - b.distanceMiles
    );
    return showAll ? list : list.slice(0, 5);
  }, [matches, filterCategory, query, sortMode, showAll]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Find Organizations
        </h1>
        <p className="mt-2 text-slate-500 dark:text-slate-400">
          Tell us where you are and what you're giving away — we'll rank the best local matches.
        </p>
      </motion.div>

      {/* Location */}
      <div className="card-surface mt-8 flex flex-col gap-3 rounded-2xl p-4 shadow-[var(--shadow-soft)] sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search size={16} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            value={zip}
            onChange={(e) => setZip(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleZipSearch()}
            placeholder="Enter ZIP code (e.g. 94538)"
            className="focus-ring w-full rounded-xl border border-slate-200 bg-transparent py-2.5 pl-10 pr-3 text-sm placeholder:text-slate-400 dark:border-white/10"
          />
        </div>
        <button
          onClick={handleZipSearch}
          className="focus-ring rounded-xl bg-[var(--color-blue-500)] px-4 py-2.5 text-sm font-semibold text-white transition-transform hover:scale-[1.02]"
        >
          Search ZIP
        </button>
        <button
          onClick={handleUseCurrentLocation}
          disabled={locating}
          className="focus-ring flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:border-slate-300 disabled:opacity-60 dark:border-white/10 dark:text-slate-300"
        >
          <Locate size={14} className={locating ? "animate-spin" : ""} />
          Current Location
        </button>
        <span className="hidden text-xs font-medium text-slate-400 sm:inline">
          Searching near <b className="text-slate-600 dark:text-slate-300">{center.label}</b>
        </span>
      </div>

      {/* Categories + text */}
      <div className="mt-8 grid gap-4 sm:grid-cols-4 lg:grid-cols-8">
        {ALL_CATEGORIES.map((cat) => (
          <CategoryCard
            key={cat}
            category={cat}
            selected={selectedCategories.includes(cat)}
            onToggle={toggleCategory}
          />
        ))}
      </div>

      <div className="mt-6">
        <label className="mb-2 block text-sm font-semibold">What would you like to donate?</label>
        <textarea
          value={itemsText}
          onChange={(e) => setItemsText(e.target.value)}
          rows={3}
          placeholder="I have winter jackets, socks, shampoo and backpacks."
          className="focus-ring card-surface w-full resize-none rounded-2xl p-4 text-sm shadow-[var(--shadow-soft)] placeholder:text-slate-400"
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        onClick={handleFindMatch}
        disabled={loading}
        className="focus-ring mt-5 flex items-center gap-2 rounded-full bg-gradient-to-r from-[var(--color-blue-500)] to-[var(--color-green-500)] px-6 py-3.5 text-sm font-bold text-white shadow-[var(--shadow-soft)] disabled:opacity-70"
      >
        <Sparkles size={16} className={loading ? "animate-pulse" : ""} />
        {loading ? "Finding your matches…" : "Find Match"}
      </motion.button>

      {/* Results */}
      <div className="mt-12">
        {hasSearched && (
          <div className="mb-6 grid gap-4 lg:grid-cols-[1fr_auto]">
            <div className="card-surface flex h-64 overflow-hidden rounded-2xl shadow-[var(--shadow-soft)] lg:h-auto">
              <MapView
                organizations={(matches ?? []).map((m) => m.organization)}
                center={center}
                selectedId={selectedOrgId}
                onSelect={(org) => setSelectedOrgId(org.id)}
              />
            </div>
            <div className="flex flex-col gap-3 sm:flex-row lg:flex-col lg:w-56">
              <div className="relative">
                <Search size={14} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search results…"
                  className="focus-ring w-full rounded-xl border border-slate-200 bg-transparent py-2 pl-8 pr-3 text-xs dark:border-white/10"
                />
              </div>
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value as DonationCategory | "all")}
                className="focus-ring rounded-xl border border-slate-200 bg-transparent py-2 px-3 text-xs dark:border-white/10 dark:bg-[#131b2e]"
              >
                <option value="all">All categories</option>
                {ALL_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {CATEGORY_META[c].label}
                  </option>
                ))}
              </select>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 p-1 text-xs dark:border-white/10">
                <SlidersHorizontal size={13} className="ml-1.5 text-slate-400" />
                <button
                  onClick={() => setSortMode("match")}
                  className={`flex-1 rounded-lg px-2 py-1.5 font-semibold ${
                    sortMode === "match" ? "bg-[var(--color-blue-50)] text-[var(--color-blue-600)] dark:bg-white/10 dark:text-white" : "text-slate-500"
                  }`}
                >
                  Best match
                </button>
                <button
                  onClick={() => setSortMode("distance")}
                  className={`flex-1 rounded-lg px-2 py-1.5 font-semibold ${
                    sortMode === "distance" ? "bg-[var(--color-blue-50)] text-[var(--color-blue-600)] dark:bg-white/10 dark:text-white" : "text-slate-500"
                  }`}
                >
                  Closest
                </button>
              </div>
            </div>
          </div>
        )}

        {loading && (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <OrgCardSkeleton key={i} />
            ))}
          </div>
        )}

        {!loading && hasSearched && displayedMatches.length === 0 && (
          <EmptyState
            icon={<PackageSearch size={22} />}
            title="No matches found"
            description="Try a different search term, clear filters, or widen your donation categories."
          />
        )}

        <AnimatePresence>
          {!loading && displayedMatches.length > 0 && (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {displayedMatches.map((m, i) => (
                <div key={m.organization.id} onMouseEnter={() => setSelectedOrgId(m.organization.id)}>
                  <OrgCard match={m} index={i} />
                </div>
              ))}
            </div>
          )}
        </AnimatePresence>

        {!loading && matches && matches.length > 5 && !showAll && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={() => setShowAll(true)}
              className="focus-ring rounded-full border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:border-slate-300 dark:border-white/10 dark:text-slate-300"
            >
              Show all {matches.length} organizations
            </button>
          </div>
        )}

        {!hasSearched && (
          <EmptyState
            icon={<Sparkles size={22} />}
            title="Your matches will appear here"
            description="Pick a location and at least one category or description above, then hit Find Match."
          />
        )}
      </div>
    </div>
  );
}
