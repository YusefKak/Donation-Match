import type { ReactNode } from "react";
import { motion } from "framer-motion";

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}

export function EmptyState({ icon, title, description, action }: EmptyStateProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center gap-3 rounded-3xl border border-dashed border-slate-200 px-6 py-16 text-center dark:border-white/10"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-blue-50)] text-[var(--color-blue-500)] dark:bg-white/5 dark:text-blue-300">
        {icon}
      </div>
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">{description}</p>
      {action}
    </motion.div>
  );
}
