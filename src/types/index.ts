export type DonationCategory =
  | "clothing"
  | "hygiene"
  | "food"
  | "school"
  | "blankets"
  | "pet"
  | "books"
  | "other";

export const CATEGORY_META: Record<
  DonationCategory,
  { label: string; emoji: string }
> = {
  clothing: { label: "Clothing", emoji: "\u{1F455}" },
  hygiene: { label: "Hygiene", emoji: "\u{1FAA5}" },
  food: { label: "Food", emoji: "\u{1F96B}" },
  school: { label: "School Supplies", emoji: "\u{1F392}" },
  blankets: { label: "Blankets", emoji: "\u{1F6CF}\uFE0F" },
  pet: { label: "Pet Supplies", emoji: "\u{1F436}" },
  books: { label: "Books", emoji: "\u{1F4DA}" },
  other: { label: "Other", emoji: "\u{1F4E6}" },
};

export interface Organization {
  id: string;
  name: string;
  mission: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  lat: number;
  lng: number;
  website: string;
  phone: string;
  hours: string;
  specialties: string[];
  acceptedCategories: DonationCategory[];
  commonlyAccepted: string[];
  donationInstructions: string;
  peopleHelpedPerYear: number;
  photoGradient: [string, string];
}

export interface MatchResult {
  organization: Organization;
  score: number;
  distanceMiles: number;
  matchedCategories: DonationCategory[];
  explanation: string;
}

export interface ExtractedDonation {
  categories: DonationCategory[];
  rawItems: string[];
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: "success" | "error" | "info";
}
