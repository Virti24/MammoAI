import { useEffect, useState } from "react";
import { Download, Search, Filter, Eye, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { auth } from "@/firebase";
import { onAuthStateChanged } from "firebase/auth";


const qualityBadge = (q: string) =>
  q === "Good" ? "badge-success" : q === "Poor" ? "badge-danger" : "badge-warning";

const statusBadge = (s: string) =>
  s === "Cleared" ? "badge-success" : s === "Alert" ? "badge-danger" : "badge-warning";

export default function ReportsPage() {
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
    if (!currentUser?.email) {
      setReports([]);
      setLoading(false);
      return;
    }

    try {
      const token = await currentUser.getIdToken();

const res = await fetch(
  "http://127.0.0.1:8000/reports",
  {
    method: "GET",
    headers: {
      Authorization: `Bearer ${token}`,
    },
  }
);

      if (!res.ok) {
        throw new Error("Failed to load reports");
      }

      const data = await res.json();
      setReports(data.reports || []);
    } catch (err) {
      console.error("Error loading reports:", err);
      setReports([]);
    } finally {
      setLoading(false);
    }
  });

  return () => unsubscribe();
}, []);
const handleExport = async () => {
  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please log in first.");
      return;
    }

    const token = await currentUser.getIdToken();

    const response = await fetch(
      "http://127.0.0.1:8000/export",
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      }
    );

    if (!response.ok) {
      throw new Error("Export failed");
    }

    const blob = await response.blob();
    const url = window.URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = "MammoAI_Reports.xlsx";
    document.body.appendChild(a);
    a.click();
    a.remove();

    window.URL.revokeObjectURL(url);

  } catch (err) {
    console.error(err);
    alert("Failed to export reports.");
  }
};

const filtered = reports.filter((r) => {
  const matchSearch =
    (r.patient_name ?? "").toLowerCase().includes(search.toLowerCase()) ||
    (r.scan_id ?? "").toString().includes(search);

  const matchStatus =
    filterStatus === "All" || r.status === filterStatus;

  return matchSearch && matchStatus;
});
    

  const statusCounts = {
    All: reports.length,
    Cleared: reports.filter((r) => r.status === "Cleared").length,
    Review: reports.filter((r) => r.status === "Review").length,
    Alert: reports.filter((r) => r.status === "Alert").length,
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-fade-in">
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">Reports</h1>
          <p className="text-muted-foreground mt-1 text-sm">{reports.length} scans in history · Last updated today</p>
        </div>
        <Button 
        onClick={handleExport}
        className="bg-primary text-primary-foreground gap-2 shadow-sm hover:bg-primary/90 text-sm" size="sm">
          <Download className="w-4 h-4" />
          Export All Reports
        </Button>
      </div>

      {/* Summary row */}
      <div className="grid sm:grid-cols-3 gap-4">
        {[
          { label: "Cleared", count: statusCounts.Cleared, color: "badge-success", bg: "bg-[hsl(var(--surface-green))]" },
          { label: "Under Review", count: statusCounts.Review, color: "badge-warning", bg: "bg-[hsl(var(--surface-amber))]" },
          { label: "Alerts", count: statusCounts.Alert, color: "badge-danger", bg: "bg-[hsl(var(--surface-red))]" },
        ].map((s) => (
          <button
            key={s.label}
            onClick={() => setFilterStatus(filterStatus === s.label ? "All" : s.label)}
            className={cn("rounded-xl p-4 border border-border shadow-card text-left hover-lift transition-all cursor-pointer", filterStatus === s.label ? s.bg : "bg-card")}
          >
            <p className="text-3xl font-bold text-foreground tabular-nums">{s.count}</p>
            <p className="text-sm text-muted-foreground mt-0.5">{s.label}</p>
          </button>
        ))}
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3 flex-wrap">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search patient or scan ID..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm bg-card border border-border rounded-lg w-full focus:outline-none focus:ring-2 focus:ring-ring text-foreground placeholder:text-muted-foreground"
          />
        </div>
        <div className="flex items-center gap-2">
          {Object.keys(statusCounts).map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium border transition-all",
                filterStatus === s
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card border-border text-muted-foreground hover:text-foreground"
              )}
            >
              {s} {s !== "All" && <span className="opacity-60">({statusCounts[s as keyof typeof statusCounts]})</span>}
            </button>
          ))}
        </div>
      </div>

      {/* Table */}
      <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-secondary/60">
            <tr>
              {["Scan ID", "Patient", "Date", "Quality", "Density", "Confidence", "Status", "Actions"].map((h) => (
                <th key={h} className="text-left px-5 py-3.5 text-xs font-semibold text-muted-foreground whitespace-nowrap">
                  <span className="flex items-center gap-1">
                    {h}
                    {["Date", "Quality", "Status"].includes(h) && <ChevronDown className="w-3 h-3 opacity-50" />}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {filtered.length === 0 ? (
              <tr>
                <td colSpan={8} className="px-5 py-12 text-center text-muted-foreground text-sm">
                  No scans match your search criteria.
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr key={row.scan_id} className="table-row-hover">
                  <td className="px-5 py-3.5">
                    <span className="font-mono text-xs text-muted-foreground">{row.scan_id}</span>
                  </td>
                  <td className="px-5 py-3.5">
                    <p className="font-medium text-foreground">{row.patient_name}</p>
                    <p className="text-xs text-muted-foreground">DOB: {row.patient_dob}</p>
                  </td>
                  <td className="px-5 py-3.5 text-muted-foreground whitespace-nowrap">
                    {new Date(row.created_at).toLocaleDateString()}

<p className="text-xs opacity-60">
  {new Date(row.created_at).toLocaleTimeString()}
</p>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", qualityBadge(row.quality))}>
                      {row.quality}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-foreground font-medium">{row.density}</td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-2">
                      <div className="h-1.5 w-16 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={cn("h-full rounded-full",
                            parseFloat(row.confidence) >= 90 ? "bg-success" : parseFloat(row.confidence) >= 80 ? "bg-primary" : "bg-warning"
                          )}
                          style={{ width: `${row.confidence}%` }}
                        />
                      </div>
                      <span className="text-foreground font-semibold tabular-nums text-xs">{Number(row.confidence).toFixed(2)}%</span>
                    </div>
                  </td>
                  <td className="px-5 py-3.5">
                    <span className={cn("inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium", statusBadge(row.status))}>
                      {row.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-1">
                      <Link to={`/results/${row.scan_id}`}>
                        <Button variant="ghost" size="icon" className="w-7 h-7" title="View results">
                          <Eye className="w-3.5 h-3.5 text-muted-foreground" />
                        </Button>
                      </Link>
                      
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <div className="px-5 py-3 border-t border-border flex items-center justify-between text-xs text-muted-foreground bg-secondary/30">
          <span>Showing {filtered.length} of {reports.length} records</span>
          <span>Page 1 of 1</span>
        </div>
      </div>
    </div>
  );
}
