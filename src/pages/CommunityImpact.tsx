import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import { Building2, Layers, MapPin, HeartHandshake } from "lucide-react";
import { organizations } from "../data/organizations";
import { CATEGORY_META, type DonationCategory } from "../types";

const CHART_COLORS = ["#3667e0", "#12b886", "#ee9d1f", "#5b8def", "#34d399", "#f7b84b", "#94a3b8", "#1c3f9e"];

const categoryBreakdown = (Object.keys(CATEGORY_META) as DonationCategory[]).map((cat) => ({
  category: CATEGORY_META[cat].label,
  organizations: organizations.filter((o) => o.acceptedCategories.includes(cat)).length,
}));

const pieData = categoryBreakdown.map((c) => ({ name: c.category, value: c.organizations }));

// Synthetic 6-month donation trend for demo purposes.
const monthlyTrend = [
  { month: "Mar", donations: 210 },
  { month: "Apr", donations: 268 },
  { month: "May", donations: 301 },
  { month: "Jun", donations: 355 },
  { month: "Jul", donations: 392 },
  { month: "Aug", donations: 438 },
];

const totalPeopleHelped = organizations.reduce((sum, o) => sum + o.peopleHelpedPerYear, 0);
const categoryCount = new Set(organizations.flatMap((o) => o.acceptedCategories)).size;

const STATS = [
  { label: "Organizations Supported", value: organizations.length.toString(), icon: Building2 },
  { label: "Donation Categories", value: categoryCount.toString(), icon: Layers },
  { label: "Nearby Organizations", value: `${organizations.length} within 25 mi`, icon: MapPin },
  {
    label: "People Helped (est.)",
    value: `${(totalPeopleHelped / 1000).toFixed(1)}k / yr`,
    icon: HeartHandshake,
  },
];

export function CommunityImpact() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="font-display text-3xl font-bold tracking-tight sm:text-4xl">
          Community Impact
        </h1>
        <p className="mt-2 max-w-xl text-slate-500 dark:text-slate-400">
          A snapshot of what DonationMatch's network could reach in the East Bay — built on demo
          data for this MVP.
        </p>
      </motion.div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {STATS.map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.06 }}
            className="card-surface rounded-2xl p-5 shadow-[var(--shadow-soft)]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--color-blue-500)] to-[var(--color-green-500)] text-white">
              <stat.icon size={16} />
            </div>
            <p className="font-display mt-3 text-2xl font-extrabold">{stat.value}</p>
            <p className="mt-0.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              {stat.label}
            </p>
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="card-surface rounded-3xl p-5 shadow-[var(--shadow-soft)] lg:col-span-3"
        >
          <h3 className="font-display font-bold">Organizations by donation category</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            How many local organizations accept each category
          </p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryBreakdown} margin={{ left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-white/10" />
                <XAxis dataKey="category" tick={{ fontSize: 11 }} interval={0} angle={-20} textAnchor="end" height={60} />
                <YAxis tick={{ fontSize: 11 }} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ borderRadius: 12, border: "none", boxShadow: "var(--shadow-soft)" }}
                />
                <Bar dataKey="organizations" radius={[8, 8, 0, 0]}>
                  {categoryBreakdown.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="card-surface rounded-3xl p-5 shadow-[var(--shadow-soft)] lg:col-span-2"
        >
          <h3 className="font-display font-bold">Category distribution</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Share of network coverage</p>
          <div className="mt-4 h-72">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={pieData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
                  {pieData.map((_, i) => (
                    <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                  ))}
                </Pie>
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "var(--shadow-soft)" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.14 }}
          className="card-surface rounded-3xl p-5 shadow-[var(--shadow-soft)] lg:col-span-5"
        >
          <h3 className="font-display font-bold">Estimated donations matched over time</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">Demo trend — 6 month window</p>
          <div className="mt-4 h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrend} margin={{ left: -20 }}>
                <defs>
                  <linearGradient id="impactGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--color-blue-500)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="var(--color-blue-500)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-white/10" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "var(--shadow-soft)" }} />
                <Area type="monotone" dataKey="donations" stroke="var(--color-blue-500)" fill="url(#impactGradient)" strokeWidth={2.5} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
