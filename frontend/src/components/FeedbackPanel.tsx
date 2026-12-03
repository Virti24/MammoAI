import { AlertTriangle, CheckCircle2, AlertCircle, Clock, Wifi, RefreshCw, MessageSquare } from "lucide-react";
import { cn } from "@/lib/utils";

type FeedbackItem = {
  id: string;
  message: string;
  detail: string;
  severity: "success" | "warning" | "error";
  time: string;
};

const staticFeedback: FeedbackItem[] = [
  {
    id: "1",
    message: "Image resolution acceptable",
    detail: "2048×2048 px — meets minimum requirements",
    severity: "success",
    time: "Now",
  },
  {
    id: "2",
    message: "Slight blur detected",
    detail: "Motion artifact in upper-right quadrant. Consider repeat if clinically significant.",
    severity: "warning",
    time: "Now",
  },
  {
    id: "3",
    message: "Low contrast in medial region",
    detail: "Histogram analysis indicates suboptimal exposure settings.",
    severity: "warning",
    time: "Now",
  },
  {
    id: "4",
    message: "Positioning within normal limits",
    detail: "Pectoralis muscle visible on MLO view.",
    severity: "success",
    time: "Now",
  },
];

const idleFeedback: FeedbackItem[] = [
  {
    id: "a",
    message: "Awaiting image upload",
    detail: "Upload a mammogram to receive real-time quality feedback.",
    severity: "success",
    time: "—",
  },
  {
    id: "b",
    message: "System ready",
    detail: "AI models loaded and operational. Average processing time < 2s.",
    severity: "success",
    time: "—",
  },
];

const iconMap = {
  success: CheckCircle2,
  warning: AlertTriangle,
  error: AlertCircle,
};

const colorMap = {
  success: {
    icon: "text-success",
    bg: "bg-[hsl(var(--surface-green))]",
    border: "border-l-success",
    dot: "bg-success",
  },
  warning: {
    icon: "text-warning",
    bg: "bg-[hsl(var(--surface-amber))]",
    border: "border-l-warning",
    dot: "bg-warning",
  },
  error: {
    icon: "text-destructive",
    bg: "bg-[hsl(var(--surface-red))]",
    border: "border-l-destructive",
    dot: "bg-destructive",
  },
};

export default function FeedbackPanel({
  active,
  prediction,
  confidence,
  feedback = [],
}: {
  active: boolean;
  prediction?: string;
  confidence?: number;
  feedback?: FeedbackItem[];
}) 
 {
 const dynamicFeedback: FeedbackItem[] = active
  ? feedback.map((item, index) => ({
      id: `feedback-${index}`,
      message: item.message,
      detail: item.detail,
      severity: item.severity,
      time: "Now",
    }))
  : idleFeedback;

const warnings = dynamicFeedback.filter(
  (f) => f.severity === "warning" || f.severity === "error"
).length;

  return (
    <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-primary" />
          <h3 className="font-semibold text-foreground text-sm">Real-Time Feedback</h3>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={cn("w-2 h-2 rounded-full", active ? "bg-success animate-pulse" : "bg-muted-foreground/40")} />
          <span className="text-xs text-muted-foreground">{active ? "Active" : "Idle"}</span>
        </div>
      </div>

      {/* Summary badges */}
      {active && (
        <div className="flex items-center gap-2 px-4 py-2.5 bg-secondary/50 border-b border-border text-xs">
          <span className="inline-flex items-center gap-1 badge-success px-2 py-0.5 rounded-full">
            <CheckCircle2 className="w-3 h-3" />
            {dynamicFeedback.filter((f) => f.severity === "success").length} OK
          </span>
          <span className="inline-flex items-center gap-1 badge-warning px-2 py-0.5 rounded-full">
            <AlertTriangle className="w-3 h-3" />
            {warnings} {warnings === 1 ? "Warning" : "Warnings"}
          </span>
        </div>
      )}

      {/* Feedback list */}
      <div className="divide-y divide-border max-h-[340px] overflow-y-auto">
        {dynamicFeedback.map((item) => {
          const Icon = iconMap[item.severity];
          const colors = colorMap[item.severity];
          return (
            <div
              key={item.id}
              className={cn("flex gap-3 px-4 py-3.5 border-l-2 result-highlight transition-all animate-fade-in", `border-l-[hsl(var(--${item.severity === 'success' ? 'success' : item.severity === 'warning' ? 'warning' : 'destructive'}))]`)}
            >
              <div className={cn("w-6 h-6 rounded-md flex items-center justify-center flex-shrink-0 mt-0.5", colors.bg)}>
                <Icon className={cn("w-3.5 h-3.5", colors.icon)} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <p className="text-sm font-medium text-foreground">{item.message}</p>
                  <span className="text-xs text-muted-foreground flex-shrink-0 flex items-center gap-1">
                    <Clock className="w-2.5 h-2.5" />
                    {item.time}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">{item.detail}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-border flex items-center gap-2 text-xs text-muted-foreground">
        <Wifi className="w-3 h-3" />
        <span>Connected to AI engine</span>
        <RefreshCw className="w-3 h-3 ml-auto" />
        <span>Live</span>
      </div>
    </div>
  );
}
