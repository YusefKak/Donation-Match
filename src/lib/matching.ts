import type { DonationCategory, ExtractedDonation, Organization } from "../types";

// Keyword lexicon used to classify free-text donation descriptions into
// categories. This mirrors the categories a Gemini/OpenAI call would return,
// and is also used as the offline fallback when no AI key is configured.
const CATEGORY_KEYWORDS: Record<DonationCategory, string[]> = {
  clothing: [
    "jacket",
    "coat",
    "shirt",
    "pants",
    "clothes",
    "clothing",
    "sock",
    "shoe",
    "sweater",
    "dress",
    "suit",
    "sneaker",
    "hoodie",
    "scarf",
    "glove",
  ],
  hygiene: [
    "shampoo",
    "soap",
    "toothpaste",
    "toothbrush",
    "hygiene",
    "toiletries",
    "deodorant",
    "razor",
    "diaper",
    "wipes",
    "conditioner",
  ],
  food: [
    "food",
    "canned",
    "can of",
    "rice",
    "pasta",
    "peanut butter",
    "formula",
    "grocery",
    "groceries",
    "cereal",
    "beans",
    "snack",
  ],
  school: [
    "backpack",
    "school supplies",
    "notebook",
    "pencil",
    "pen",
    "binder",
    "folder",
    "calculator",
    "crayon",
    "supplies",
  ],
  blankets: ["blanket", "sleeping bag", "quilt", "comforter", "bedding", "pillow"],
  pet: ["dog", "cat", "pet", "leash", "kibble", "collar", "crate", "litter"],
  books: ["book", "novel", "textbook", "picture book", "storybook"],
  other: [],
};

/** Offline keyword-based classifier — used when no AI key is configured. */
export function extractCategoriesLocally(text: string): ExtractedDonation {
  const lower = text.toLowerCase();
  const found = new Set<DonationCategory>();

  (Object.keys(CATEGORY_KEYWORDS) as DonationCategory[]).forEach((cat) => {
    for (const kw of CATEGORY_KEYWORDS[cat]) {
      if (kw && lower.includes(kw)) {
        found.add(cat);
        break;
      }
    }
  });

  if (found.size === 0) found.add("other");

  const rawItems = text
    .split(/,| and |\n/i)
    .map((s) => s.trim())
    .filter(Boolean);

  return { categories: Array.from(found), rawItems };
}

const MAX_RELEVANT_DISTANCE = 30; // miles, beyond which distance score bottoms out

export function scoreOrganization(
  org: Organization,
  userCategories: DonationCategory[],
  distanceMiles: number
): { score: number; matchedCategories: DonationCategory[] } {
  const matchedCategories = org.acceptedCategories.filter((c) =>
    userCategories.includes(c)
  );

  const overlapRatio =
    userCategories.length === 0 ? 0 : matchedCategories.length / userCategories.length;

  const categoryScore = overlapRatio * 68;

  // Small bonus if the org specializes tightly in the matched categories
  // (fewer total categories offered = more focused fit).
  const focusBonus =
    matchedCategories.length > 0
      ? Math.max(0, 6 - org.acceptedCategories.length) * 1.5
      : 0;

  const distanceRatio = Math.max(0, 1 - distanceMiles / MAX_RELEVANT_DISTANCE);
  const distanceScore = distanceRatio * 26;

  let score = categoryScore + focusBonus + distanceScore;
  if (matchedCategories.length === 0) {
    score = Math.min(score, 35); // cap poor category fits regardless of distance
  }
  score = Math.max(4, Math.min(99, Math.round(score)));

  return { score, matchedCategories };
}

/** Deterministic, template-based explanation — fallback when no AI key is configured. */
export function explainMatchLocally(
  org: Organization,
  matchedCategories: DonationCategory[],
  distanceMiles: number,
  score: number
): string {
  const dist = distanceMiles.toFixed(1);

  if (matchedCategories.length === 0) {
    return `${org.name} focuses on ${org.specialties[0]?.toLowerCase() ?? "other needs"}, which doesn't line up with what you're donating right now. It's ${dist} mi away, but a stronger match is likely elsewhere on this list.`;
  }

  const cats = matchedCategories
    .map((c) => c)
    .slice(0, 3)
    .join(", ");

  const tone =
    score >= 85
      ? "an excellent fit"
      : score >= 65
      ? "a solid fit"
      : "a reasonable fit";

  return `${org.name} directly accepts ${cats}, making this ${tone} for what you're giving away. They're ${dist} mi from your location and specialize in ${org.specialties[0]?.toLowerCase() ?? "community support"}, so your donation should reach people who need it quickly.`;
}
