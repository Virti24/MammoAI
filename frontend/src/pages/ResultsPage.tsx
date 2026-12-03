import jsPDF from "jspdf";
import { Link, useParams } from "react-router-dom";
import { Download, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import FeedbackPanel from "@/components/FeedbackPanel";
import { useEffect, useState } from "react";
import { auth } from "../firebase";
// consolidated imports above

function ConfidenceRing({ value }: { value: number }) {
  const radius = 45;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (value / 100) * circ;

  const color =
    value >= 90
      ? "#22c55e"
      : value >= 70
      ? "#3b82f6"
      : "#f59e0b";

  return (
    <div className="relative w-28 h-28 mx-auto">
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full -rotate-90"
      >
        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke="hsl(210,22%,88%)"
          strokeWidth="8"
        />

        <circle
          cx="50"
          cy="50"
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth="8"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          style={{
            transition:
              "stroke-dashoffset 1s cubic-bezier(0.16,1,0.3,1)",
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-xl font-bold tabular-nums text-foreground">
          {Number(value).toFixed(2)}%
        </span>

        <span className="text-[10px] text-muted-foreground font-medium">
          Confidence
        </span>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  const { scan_id } = useParams();
  console.log("scan_id from URL:", scan_id);
  const [report, setReport] = useState<any>(null);
 

  useEffect(() => {
  const fetchReport = async () => {
    try {
      const currentUser = auth.currentUser;

      if (!currentUser) {
        console.error("Please log in first.");
        return;
      }

      const token = await currentUser.getIdToken();

      const res = await fetch(
        `http://127.0.0.1:8000/report/${scan_id}`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!res.ok) {
        throw new Error("Failed to load report");
      }

      const data = await res.json();

      console.log("Backend response:", data);
      console.log("Confidence value:", data.confidence);
      console.log("Confidence type:", typeof data.confidence);

      if (!data.image_url) {
        console.error("Image URL missing:", data);
      }

      setReport(data);

    } catch (err) {
      console.error("Error loading report:", err);
    }
  };

  fetchReport();
}, [scan_id]);

  if (!report) {
    return <h2>Loading report...</h2>;
  }
  
  const feedback =
  report.prediction === "Cancer"
    ? [
        {
          id: "abnormality-detected",
          time: "Just now",
          message: "Abnormality detected",
          detail: `The AI model classified this image as Cancer with ${Number(report.confidence).toFixed(2)}% confidence.`,
          severity: "error" as const,
        },
        {
          id: "clinical-review-recommended",
          time: "Just now",
          message: "Clinical review recommended",
          detail: "This AI result should be reviewed by a qualified medical professional.",
          severity: "warning" as const,
        },
      ]
    : [
        {
          id: "no-suspicious-abnormality",
          time: "Just now",
          message: "No suspicious abnormality detected",
          detail: `The AI model classified this image as Normal with ${Number(report.confidence).toFixed(2)}% confidence.`,
          severity: "success" as const,
        },
      ];

  console.log(scan_id); // SC-284292
const exportPDF = async () => {
  const pdf = new jsPDF("p", "mm", "a4");

  let y = 20;

  // Title
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.text("MammoAI", 105, y, { align: "center" });

  y += 8;

  pdf.setFontSize(14);
  pdf.text("AI Breast Cancer Screening Report", 105, y, {
    align: "center",
  });

  y += 10;
  pdf.line(15, y, 195, y);

  y += 10;

  // Patient Information
  pdf.setFontSize(14);
  pdf.text("Patient Information", 15, y);

  y += 8;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(11);

  pdf.text(`Patient Name : ${report.patient_name}`, 20, y);
  y += 7;

  pdf.text(`Patient DOB : ${report.patient_dob || "-"}`, 20, y);
  y += 7;

  pdf.text(`Scan ID : ${report.scan_id}`, 20, y);
  y += 7;

  pdf.text(
    `Date : ${new Date(report.created_at).toLocaleString()}`,
    20,
    y
  );

  y += 12;

  pdf.line(15, y, 195, y);

  y += 10;

  // AI Analysis
  pdf.setFont("helvetica", "bold");
  pdf.text("AI Analysis", 15, y);

  y += 8;

  pdf.setFont("helvetica", "normal");

  pdf.text(`Prediction : ${report.prediction}`, 20, y);
  y += 7;

  pdf.text(
    `Confidence : ${Number(report.confidence).toFixed(2)}%`,
    20,
    y
  );

  y += 12;

  if (report.prediction === "Cancer") {
    pdf.setTextColor(220, 38, 38);
    pdf.text(
      "AI detected suspicious abnormalities. Clinical review recommended.",
      20,
      y
    );
  } else {
    pdf.setTextColor(22, 163, 74);
    pdf.text(
      "No suspicious abnormalities detected.",
      20,
      y
    );
  }

  pdf.setTextColor(0);

  y += 15;

  // Mammogram Image
  pdf.setFont("helvetica", "bold");
  pdf.text("Mammogram Image", 15, y);

  y += 8;

  // Fetch image from backend
const response = await fetch(report.image_url);

if (!response.ok) {
  throw new Error("Unable to fetch mammogram image");
}
const blob = await response.blob();

const reader = new FileReader();

reader.readAsDataURL(blob);

reader.onloadend = () => {
  const imgData = reader.result as string;

  pdf.addImage(imgData, "JPEG", 35, y, 140, 100);

  y += 115;

  pdf.line(15, y, 195, y);

  y += 10;

  pdf.setFont("helvetica", "bold");
  pdf.text("Disclaimer", 15, y);

  y += 8;

  pdf.setFont("helvetica", "normal");

  pdf.text(
    "This report is AI-generated and must be reviewed by a qualified radiologist.",
    15,
    y
  );

  y += 20;

  pdf.text("Doctor Signature: ___________________", 15, y);

  pdf.save(`MammoAI_Report_${report.scan_id}.pdf`);
};
};

  return (
  <div
    
    className="max-w-5xl mx-auto space-y-6 animate-fade-in"
  >

      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground tracking-tight">
            Analysis Results
          </h1>

          <p className="text-muted-foreground mt-1 text-sm">
            Scan ID: {report.scan_id} · Analyzed{" "}
            {new Date(report.created_at).toLocaleString()}
          </p>
        </div>

        <div className="flex gap-2 flex-wrap">

          <Link to="/upload">
            <Button
              variant="outline"
              className="gap-2 text-sm"
              size="sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              New Scan
            </Button>
          </Link>

          <Button
            onClick={exportPDF}
            className="bg-primary text-primary-foreground gap-2 text-sm shadow-sm"
            size="sm"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report
          </Button>

        </div>
      </div>

      {/* Main Grid */}
      <div className="grid lg:grid-cols-5 gap-5">

        {/* LEFT COLUMN */}
        <div className="lg:col-span-3 space-y-4">

          {/* Scan Preview */}
          <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">

            <div className="px-4 py-3 border-b border-border flex items-center gap-2 text-sm font-medium text-foreground">
              <span className="w-2 h-2 rounded-full bg-success animate-pulse" />
              Scan Preview
            </div>

            <div className="bg-black aspect-video flex items-center justify-center">
              <img
              src={report.image_url}
              alt="Uploaded Mammogram"
              className="max-w-full max-h-full object-contain"
              />
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN */}
        <div className="lg:col-span-2 space-y-4">

          {/* Confidence */}
          <div className="bg-card rounded-xl border border-border shadow-card p-5 text-center">

            <h3 className="font-semibold text-foreground text-sm mb-4">
              AI Confidence Score
            </h3>

            <ConfidenceRing value={Number(report.confidence || 0)} />

            <p className="text-xs text-muted-foreground mt-3">
              Confidence returned by the AI model.
            </p>

          </div>

          {/* Prediction Result */}
          <div className="bg-card rounded-xl border border-border shadow-card p-5">

            <h3 className="font-semibold text-foreground text-sm mb-4">
              Prediction Result
            </h3>

            <div className="space-y-4">

              <div>
                <p className="text-sm text-muted-foreground">
                  Prediction
                </p>

                <p className="text-2xl font-bold text-foreground">
                  {report.prediction}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground">
                  Confidence
                </p>

                <p className="text-2xl font-bold text-foreground">
                  {Number(report.confidence).toFixed(2)}%
                </p>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* Feedback */}
      <FeedbackPanel
        active={true}
        prediction={report.prediction}
        confidence={Number(report.confidence)}
        feedback={feedback}
      />

    </div>
  );
}
