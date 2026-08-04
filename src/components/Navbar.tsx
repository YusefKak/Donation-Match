import { NavLink } from "react-router-dom";
import { Heart, Moon, Sun, Menu, X } from "lucide-react";
import { useState } from "react";
import { useTheme } from "../hooks/useTheme";

const LINKS = [
  { to: "/", label: "Home" },
  { to: "/find", label: "Find Organizations" },
  { to: "/impact", label: "Community Impact" },
];

export function Navbar() {
  const { theme, toggle } = useTheme();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 glass border-b border-black/[0.04] dark:border-white/[0.06]">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <NavLink to="/" className="flex items-center gap-2 focus-ring rounded-lg" onClick={() => setOpen(false)}>
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-blue-500)] to-[var(--color-green-500)] text-white shadow-[var(--shadow-soft)]">
            <Heart size={16} fill="currentColor" strokeWidth={0} />
          </span>
          <span className="font-display text-[17px] font-bold tracking-tight">DonationMatch</span>
        </NavLink>

        <nav className="hidden items-center gap-1 md:flex">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              className={({ isActive }) =>
                `focus-ring rounded-full px-4 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-[var(--color-blue-50)] text-[var(--color-blue-600)] dark:bg-white/10 dark:text-white"
                    : "text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            onClick={toggle}
            aria-label="Toggle dark mode"
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-colors hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10"
          >
            {theme === "dark" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <NavLink
            to="/find"
            className="hidden rounded-full bg-[var(--color-ink)] px-4 py-2 text-sm font-semibold text-white transition-transform hover:scale-[1.03] dark:bg-white dark:text-[var(--color-ink)] sm:inline-block"
          >
            Donate now
          </NavLink>
          <button
            className="focus-ring flex h-9 w-9 items-center justify-center rounded-full text-slate-500 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10 md:hidden"
            onClick={() => setOpen((o) => !o)}
            aria-label="Toggle menu"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="flex flex-col gap-1 border-t border-black/[0.04] px-4 pb-4 pt-2 dark:border-white/[0.06] md:hidden">
          {LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `rounded-xl px-4 py-2.5 text-sm font-medium ${
                  isActive
                    ? "bg-[var(--color-blue-50)] text-[var(--color-blue-600)] dark:bg-white/10 dark:text-white"
                    : "text-slate-600 dark:text-slate-300"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      )}
    </header>
  );
}
