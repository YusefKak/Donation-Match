import { collection, getDocs } from "firebase/firestore";
import { db, isFirebaseConfigured } from "./firebase";
import { organizations as seedOrganizations } from "../data/organizations";
import type { Organization } from "../types";

let cache: Organization[] | null = null;

/**
 * Returns the full list of organizations. Reads from Firestore's
 * "organizations" collection when Firebase env vars are configured;
 * otherwise serves the local seed data so the app is fully functional
 * with zero setup, per the hackathon brief.
 */
export async function getOrganizations(): Promise<Organization[]> {
  if (cache) return cache;

  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, "organizations"));
      if (!snap.empty) {
        cache = snap.docs.map((d) => d.data() as Organization);
        return cache;
      }
    } catch (err) {
      console.warn("Firestore read failed, falling back to seed data:", err);
    }
  }

  cache = seedOrganizations;
  return cache;
}

export async function getOrganizationById(id: string): Promise<Organization | undefined> {
  const all = await getOrganizations();
  return all.find((o) => o.id === id);
}
