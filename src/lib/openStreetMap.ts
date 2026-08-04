import type {
  DonationCategory,
  Organization,
} from "../types";

interface OverpassElement {
  id: number;
  type: "node" | "way" | "relation";
  lat?: number;
  lon?: number;
  center?: {
    lat: number;
    lon: number;
  };
  tags?: Record<string, string>;
}

interface OverpassResponse {
  elements: OverpassElement[];
}

export async function findNearbyOrganizations(
  lat: number,
  lng: number
): Promise<Organization[]> {
  const radiusMeters = 25000;

  const query = `
    [out:json][timeout:25];
    (
      nwr(around:${radiusMeters},${lat},${lng})
        ["amenity"="social_facility"];

      nwr(around:${radiusMeters},${lat},${lng})
        ["social_facility"="shelter"];

      nwr(around:${radiusMeters},${lat},${lng})
        ["amenity"="food_bank"];

      nwr(around:${radiusMeters},${lat},${lng})
        ["shop"="charity"];

      nwr(around:${radiusMeters},${lat},${lng})
        ["office"="ngo"];
    );
    out center tags;
  `;

  const response = await fetch(
    "https://overpass-api.de/api/interpreter",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({
        data: query,
      }),
    }
  );

  if (!response.ok) {
    throw new Error(
      "Could not load nearby organizations from OpenStreetMap."
    );
  }

  const data = (await response.json()) as OverpassResponse;

  return data.elements
    .map((element) => convertElement(element, lat, lng))
    .filter(
      (organization): organization is Organization =>
        organization !== null
    )
    .filter(
      (organization, index, all) =>
        all.findIndex(
          (other) =>
            other.name.toLowerCase() ===
            organization.name.toLowerCase()
        ) === index
    )
    .slice(0, 20);
}

function convertElement(
  element: OverpassElement,
  fallbackLat: number,
  fallbackLng: number
): Organization | null {
  const tags = element.tags ?? {};

  const latitude = element.lat ?? element.center?.lat;
  const longitude = element.lon ?? element.center?.lon;

  if (latitude === undefined || longitude === undefined) {
    return null;
  }

  const name =
    tags.name ||
    tags.operator ||
    tags.brand ||
    "Community Organization";

  const inferred = inferOrganizationDetails(name, tags);

  return {
    id: `osm-${element.type}-${element.id}`,
    name,
    mission: inferred.mission,
    address: buildAddress(tags),
    city: tags["addr:city"] ?? "",
    state: tags["addr:state"] ?? "",
    zip: tags["addr:postcode"] ?? "",
    lat: latitude ?? fallbackLat,
    lng: longitude ?? fallbackLng,
    website:
      tags.website ||
      tags["contact:website"] ||
      "",
    phone:
      tags.phone ||
      tags["contact:phone"] ||
      "",
    hours:
      tags.opening_hours ||
      "Contact the organization for hours",
    specialties: inferred.specialties,
    acceptedCategories: inferred.categories,
    commonlyAccepted: inferred.commonlyAccepted,
    donationInstructions:
      "Donation categories are suggested from the organization's listed services. Contact the organization before donating to confirm what it accepts.",
    peopleHelpedPerYear: 0,
    photoGradient: ["#3667e0", "#12b886"],
  };
}

function buildAddress(tags: Record<string, string>): string {
  const street = [
    tags["addr:housenumber"],
    tags["addr:street"],
  ]
    .filter(Boolean)
    .join(" ");

  const cityLine = [
    tags["addr:city"],
    tags["addr:state"],
    tags["addr:postcode"],
  ]
    .filter(Boolean)
    .join(", ");

  return (
    [street, cityLine].filter(Boolean).join(", ") ||
    "Address not listed"
  );
}

function inferOrganizationDetails(
  name: string,
  tags: Record<string, string>
): {
  mission: string;
  specialties: string[];
  categories: DonationCategory[];
  commonlyAccepted: string[];
} {
  const text = [
    name,
    tags.amenity,
    tags.social_facility,
    tags.description,
    tags.operator,
    tags.shop,
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  if (
    text.includes("food") ||
    text.includes("pantry") ||
    text.includes("meal")
  ) {
    return {
      mission:
        "Provides food assistance and essential groceries to community members.",
      specialties: ["Food assistance", "Community support"],
      categories: ["food"],
      commonlyAccepted: [
        "Canned food",
        "Rice",
        "Pasta",
        "Peanut butter",
        "Shelf-stable groceries",
      ],
    };
  }

  if (
    text.includes("animal") ||
    text.includes("pet") ||
    text.includes("humane")
  ) {
    return {
      mission:
        "Supports animal rescue, care, and adoption services.",
      specialties: ["Animal welfare", "Pet support"],
      categories: ["pet", "blankets"],
      commonlyAccepted: [
        "Pet food",
        "Towels",
        "Blankets",
        "Pet toys",
        "Leashes",
      ],
    };
  }

  if (
    text.includes("youth") ||
    text.includes("child") ||
    text.includes("school")
  ) {
    return {
      mission:
        "Supports children and young people through education and community programs.",
      specialties: ["Youth services", "Education"],
      categories: ["school", "books", "clothing"],
      commonlyAccepted: [
        "Books",
        "Backpacks",
        "School supplies",
        "Children's clothing",
      ],
    };
  }

  if (
    text.includes("women") ||
    text.includes("family") ||
    text.includes("domestic")
  ) {
    return {
      mission:
        "Provides support and essential resources for individuals and families.",
      specialties: ["Family services", "Emergency support"],
      categories: [
        "clothing",
        "hygiene",
        "blankets",
        "school",
      ],
      commonlyAccepted: [
        "Hygiene products",
        "Clothing",
        "Blankets",
        "Baby supplies",
        "School supplies",
      ],
    };
  }

  return {
    mission:
      "Provides shelter, basic-needs assistance, or community support services.",
    specialties: ["Community assistance", "Basic needs"],
    categories: ["clothing", "hygiene", "blankets"],
    commonlyAccepted: [
      "Clothing",
      "Socks",
      "Hygiene products",
      "Blankets",
      "Toiletries",
    ],
  };
}