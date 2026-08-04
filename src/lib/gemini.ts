import type { DonationCategory, ExtractedDonation, Organization } from "../types";
import { extractCategoriesLocally, explainMatchLocally } from "./matching";

const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY as string | undefined;
const GEMINI_MODEL = "gemini-2.0-flash";
const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

const ALL_CATEGORIES: DonationCategory[] = [
  "clothing",
  "hygiene",
  "food",
  "school",
  "blankets",
  "pet",
  "books",
  "other",
];

/**
 * Extracts donation categories from free text. Uses Gemini when
 * VITE_GEMINI_API_KEY is configured, otherwise falls back to a fast local
 * keyword classifier so the app stays fully functional out of the box.
 */
export async function extractCategories(text: string): Promise<ExtractedDonation> {
  if (!GEMINI_KEY) return extractCategoriesLocally(text);

  try {
    const prompt = `Classify the donation items below into zero or more of these categories: ${ALL_CATEGORIES.join(
      ", "
    )}.
Items: "${text}"
Respond with ONLY a JSON array of category strings from the list above, nothing else.`;

    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!res.ok) throw new Error(`Gemini request failed: ${res.status}`);
    const data = await res.json();
    const raw: string = data?.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
    const cleaned = raw.replace(/```json|```/g, "").trim();
    const parsed = JSON.parse(cleaned) as string[];
    const categories = parsed.filter((c): c is DonationCategory =>
      ALL_CATEGORIES.includes(c as DonationCategory)
    );

    return {
      categories: categories.length ? categories : ["other"],
      rawItems: text.split(/,| and |\n/i).map((s) => s.trim()).filter(Boolean),
    };
  } catch (err) {
    console.warn("Gemini extraction failed, using local fallback:", err);
    return extractCategoriesLocally(text);
  }
}

/**
 * Explains why an organization is or isn't a good match. Uses Gemini when
 * configured, otherwise a deterministic local template (still under 80 words).
 */
export async function explainMatch(
  userItems: string,
  org: Organization,
  matchedCategories: DonationCategory[],
  distanceMiles: number,
  score: number
): Promise<string> {
  if (!GEMINI_KEY) {
    return explainMatchLocally(org, matchedCategories, distanceMiles, score);
  }

  try {
    const prompt = `The user wants to donate:
${userItems}

Organization specializes in:
${org.name} — ${org.specialties.join(", ")}. Commonly accepted: ${org.commonlyAccepted.join(
      ", "
    )}.

Explain why this organization is or is not a good match. Keep it under 80 words.`;

    const res = await fetch(`${GEMINI_URL}?key=${GEMINI_KEY}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
      }),
    });

    if (!res.ok) throw new Error(`Gemini request failed: ${res.status}`);
    const data = await res.json();
    const text: string | undefined = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text?.trim() || explainMatchLocally(org, matchedCategories, distanceMiles, score);
  } catch (err) {
    console.warn("Gemini explanation failed, using local fallback:", err);
    return explainMatchLocally(org, matchedCategories, distanceMiles, score);
  }
}

export const isAiConfigured = Boolean(GEMINI_KEY);
