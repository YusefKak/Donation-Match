import { motion } from "framer-motion";
import { CATEGORY_META, type DonationCategory } from "../types";

interface CategoryCardProps {
  category: DonationCategory;
  selected: boolean;
  onToggle: (category: DonationCategory) => void;
}

export function CategoryCard({ category, selected, onToggle }: CategoryCardProps) {
  const meta = CATEGORY_META[category];
  return (
    <motion.button
      type="button"
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onToggle(category)}
      aria-pressed={selected}
      className={`focus-ring flex flex-col items-center gap-2 rounded-2xl border p-4 text-center transition-colors ${
        selected
          ? "border-transparent bg-gradient-to-br from-[var(--color-blue-500)] to-[var(--color-green-500)] text-white shadow-[var(--shadow-soft)]"
          : "card-surface text-slate-600 hover:border-[var(--color-blue-400)]/40 dark:text-slate-300"
      }`}
    >
      <span className="text-2xl">{meta.emoji}</span>
      <span className="text-xs font-semibold">{meta.label}</span>
    </motion.button>
  );
}
