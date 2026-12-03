import { Activity, TrendingUp, AlertTriangle, CheckCircle2, Scan, Clock, ArrowUpRight, Eye } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell,
} from "recharts";


const colorMap = {
  blue: { bg: "bg-[hsl(var(--surface-blue))]", icon: "text-primary" },
  green: { bg: "bg-[hsl(var(--surface-green))]", icon: "text-success" },
  amber: { bg: "bg-[hsl(var(--surface-amber))]", icon: "text-warning" },
};

const statusBadge = (status: string) => {
  if (status === "Cleared") return "badge-success";
  if (status === "Alert") return "badge-danger";
  return "badge-warning";
};


export default function DashboardPage() {

  const [dashboard, setDashboard] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const statsCards = [
    {
      label: "Total Scans",
      value: dashboard?.total ?? 0,
      change: "All uploaded scans",
      trend: "up",
      icon: Scan,
      color: "blue",
    },
    {
      label: "Average Confidence",
      value: `${dashboard?.average_confidence ?? 0}%`,
      change: "AI confidence",
      trend: "up",
      icon: TrendingUp,
      color: "green",
    },
    {
      label: "Cancer Detected",
      value: dashboard?.cancer ?? 0,
      change: "Detected cases",
      trend: "neutral",
      icon: AlertTriangle,
      color: "amber",
    },
    {
      label: "Normal Scans",
      value: dashboard?.normal ?? 0,
      change: "Healthy cases",
      trend: "up",
      icon: CheckCircle2,
      color: "green",
    },
  ];
  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    setUser(currentUser);

    if (!currentUser?.email) {
      setDashboard(null);
      setLoading(false);
      return;
    }

    try {
      const token = await currentUser.getIdToken();

const res = await fetch(
  "http://127.0.0.1:8000/dashboard",
  {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      if (!res.ok) {
        throw new Error("Failed to load dashboard");
      }

      const data = await res.json();
      setDashboard(data);
      console.log("Dashboard updated:", data);
    } catch (err) {
      console.error("Dashboard error:", err);
    } finally {
      setLoading(false);
    }
  });

  return () => unsubscribe();
}, []);



  ;
  const weeklyData = dashboard?.weekly || [];
  const densityData = [
  {
    label: "Normal",
    count: dashboard?.normal || 0,
    color: "#22c55e",
  },
  {
    label: "Cancer",
    count: dashboard?.cancer || 0,
    color: "#ef4444",
  },
];
const initials =
  user?.displayName
    ?.split(" ")
    .map((n: string) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) || "DR";

    if (loading) {
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <p className="text-muted-foreground animate-pulse">
        Loading dashboard...
      </p>
    </div>
  );
}
  

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header */}
      <div className="flex items-start justify-between">
  <div>
    <h1 className="text-2xl font-bold text-foreground tracking-tight">
     Good afternoon, {user?.displayName || user?.email?.split("@")[0] || "Doctor"}
    </h1>

    <p className="text-muted-foreground mt-1 text-sm">
      Here's your screening activity for today —{" "}
      {new Date().toLocaleDateString("en-US", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric",
      })}
    </p>

    <p className="text-xs text-muted-foreground mt-1">
      Signed in as <strong>{user?.email}</strong>
    </p>
  </div>

  <Link to="/upload">
    <Button className="bg-primary text-primary-foreground gap-2 shadow-sm hover:bg-primary/90">
      <Scan className="w-4 h-4" />
      New Scan
    </Button>
  </Link>
</div>

      {/* Stat cards */}
      <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-4 stagger-children">
        {statsCards.map((card) => {
          const colors = colorMap[card.color as keyof typeof colorMap] ?? colorMap.blue;
          return (
            <div key={card.label} className="bg-card rounded-xl p-5 border border-border shadow-card hover-lift animate-reveal-up">
              <div className="flex items-start justify-between mb-4">
                <div className={`w-9 h-9 rounded-lg ${colors.bg} flex items-center justify-center`}>
                  <card.icon className={`w-4 h-4 ${colors.icon}`} />
                </div>
                {card.trend === "up" && (
                  <span className="flex items-center gap-0.5 text-xs text-success font-medium">
                    <ArrowUpRight className="w-3 h-3" />
                  </span>
                )}
              </div>
              <p className="text-2xl font-bold text-foreground tabular-nums">
  {card.value}
</p>          <p className="text-sm text-muted-foreground mt-0.5">{card.label}</p>
              <p className="text-xs text-muted-foreground/70 mt-1">{card.change}</p>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid lg:grid-cols-3 gap-5">
        {/* Weekly scans area chart */}
        <div className="lg:col-span-2 bg-card rounded-xl p-5 border border-border shadow-card">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-semibold text-foreground">Weekly Scan Volume</h2>
              <p className="text-xs text-muted-foreground mt-0.5">Total scans processed per day</p>
            </div>
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <span className="w-3 h-1 rounded-full bg-primary inline-block" />
              Scans
            </div>
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={weeklyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="scanGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(211,72%,42%)" stopOpacity={0.15} />
                  <stop offset="95%" stopColor="hsl(211,72%,42%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(210,22%,88%)" />
              <XAxis dataKey="day" tick={{ fontSize: 12, fill: "hsl(215,18%,50%)" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "hsl(215,18%,50%)" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ background: "hsl(0,0%,100%)", border: "1px solid hsl(210,22%,88%)", borderRadius: "8px", fontSize: 12 }}
              />
              <Area type="monotone" dataKey="scans" stroke="hsl(211,72%,42%)" strokeWidth={2} fill="url(#scanGrad)" dot={{ r: 3, fill: "hsl(211,72%,42%)" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Density distribution */}
        <div className="bg-card rounded-xl p-5 border border-border shadow-card">
          <h2 className="font-semibold text-foreground mb-1">Density Distribution</h2>
          <p className="text-xs text-muted-foreground mb-5">
  Prediction Distribution
</p>
          <div className="space-y-4">
            {densityData.map((item) => {
              const total = densityData.reduce((a, b) => a + b.count, 0);
              const pct = Math.round((item.count / total) * 100);
              return (
                <div key={item.label}>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-muted-foreground font-medium">{item.label}</span>
                    <span className="text-foreground font-semibold tabular-nums">{pct}%</span>
                  </div>
                  <div className="h-2 bg-secondary rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-700" style={{ width: `${pct}%`, backgroundColor: item.color }} />
                  </div>
                </div>
              );
            })}
          </div>
          <div className="mt-5 pt-4 border-t border-border grid grid-cols-2 gap-3">
            {densityData.map((item) => (
              <div key={item.label} className="flex items-center gap-1.5 text-xs">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                <span className="text-muted-foreground">{item.label}</span>
                <span className="font-semibold text-foreground ml-auto tabular-nums">{item.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

     

      {/* Recent scans */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-border">
          <div>
            <h2 className="font-semibold text-foreground">Recent Scans</h2>
            <p className="text-xs text-muted-foreground mt-0.5">Latest mammogram uploads</p>
          </div>
          <Link to="/reports">
            <Button variant="ghost" size="sm" className="gap-1 text-primary hover:text-primary text-xs">
              View all <ArrowUpRight className="w-3 h-3" />
            </Button>
          </Link>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-secondary/50">
            <tr>
              {["Scan ID", "Patient", "Date", "Quality", "Density", "Status", ""].map((h) => (
                <th key={h} className="text-left px-5 py-3 text-xs font-semibold text-muted-foreground">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {dashboard?.recent?.map((scan: any) => (
              <tr key={scan.scan_id} className="table-row-hover">
                <td className="px-5 py-3.5 font-mono text-xs text-muted-foreground">{scan.scan_id}</td>
                <td className="px-5 py-3.5 font-medium text-foreground">{scan.prediction}</td>
                <td className="px-5 py-3.5 text-muted-foreground flex items-center gap-1.5"><Clock className="w-3 h-3" />{new Date(scan.created_at).toLocaleString()}</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                    scan.quality === "Good" ? "badge-success" : scan.quality === "Poor" ? "badge-danger" : "badge-warning"
                  }`}>{Number(scan.confidence).toFixed(2)}%</span>
                </td>
                <td className="px-5 py-3.5 text-muted-foreground">--</td>
                <td className="px-5 py-3.5">
                  <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${statusBadge(scan.status)}`}>{scan.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <Link to={`/results/${scan.scan_id}`}>
                    <Button variant="ghost" size="icon" className="w-7 h-7">
                      <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                    </Button>
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
