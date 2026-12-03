import { useState, useRef, useCallback } from "react";
import { Upload, ImageIcon, X, Loader2, Scan, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import FeedbackPanel from "@/components/FeedbackPanel";
import { useLocation } from "react-router-dom";
import { auth } from "../firebase";

export default function UploadPage() {
  const [patientName, setPatientName] = useState("");
  const [patientDob, setPatientDob] = useState("");
  const [dragging, setDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const [result, setResult] = useState<any>(null);

  const handleFile = (f: File) => {
    if (!f.type.startsWith("image/")) return;
    setFile(f);
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(f);
  };

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) handleFile(f);
  }, []);

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(true);
  };

  const onDragLeave = () => setDragging(false);

  const isImageBlurry = (file: File): Promise<boolean> => {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d")!;
      ctx.drawImage(img, 0, 0);

      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;

      let diff = 0;
      for (let i = 4; i < imageData.length; i += 4) {
        diff += Math.abs(imageData[i] - imageData[i - 4]);
      }

      resolve(diff / imageData.length < 5);
    };

    img.src = URL.createObjectURL(file);
  });
};
const handleAnalyze = async () => {
  if (!patientName.trim()) {
    alert("Please enter the patient's name.");
    return;
  }

  if (!patientDob) {
    alert("Please select the patient's date of birth.");
    return;
  }

  if (!file) {
    alert("Please select a mammogram image.");
    return;
  }

  setLoading(true);

  try {
    const currentUser = auth.currentUser;

    if (!currentUser) {
      alert("Please log in first.");
      return;
    }

    const token = await currentUser.getIdToken();

    const formData = new FormData();
    formData.append("file", file);
    formData.append("patient_name", patientName);
    formData.append("patient_dob", patientDob);

    const response = await fetch("http://127.0.0.1:8000/predict", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
      },
      body: formData,
    });

    if (!response.ok) {
      throw new Error("Prediction failed");
    }

    const data = await response.json();

    console.log("Backend response:", data);

    navigate(`/results/${data.scan_id}`, {
      state: {
        feedback: data.feedback,
      },
    });

  } catch (error) {
    alert("Error connecting to backend.");
    console.error(error);
  } finally {
    setLoading(false);
  }
};

  const clearFile = () => {
    setFile(null);
    setPreview(null);
    setProgress(0);
    setLoading(false);
  };

  const steps = [
    { label: "Preprocessing", done: progress > 20 },
    { label: "Quality Assessment", done: progress > 45 },
    { label: "Density Analysis", done: progress > 70 },
    { label: "Generating Report", done: progress > 90 },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-foreground tracking-tight">Upload Mammogram</h1>
        <p className="text-muted-foreground mt-1 text-sm">Upload a DICOM or JPEG mammogram image for AI quality and density analysis.</p>
      </div>

      <div className="grid lg:grid-cols-5 gap-5">
        {/* Upload area */}
        <div className="lg:col-span-3 space-y-4">

          {/* Patient Details */}
<div className="bg-card rounded-xl border border-border p-5 space-y-4">
  <h3 className="text-lg font-semibold">Patient Details</h3>

  <div>
    <label className="block text-sm font-medium mb-1">
      Patient Name
    </label>
    <input
  type="text"
  required
  value={patientName}
  onChange={(e) => setPatientName(e.target.value)}
  placeholder="Enter patient name"
  className="w-full border rounded-lg px-3 py-2"
/>
  </div>

  <div>
    <label className="block text-sm font-medium mb-1">
      Patient DOB
    </label>
    <input
  type="date"
  required
  value={patientDob}
  onChange={(e) => setPatientDob(e.target.value)}
  className="w-full border rounded-lg px-3 py-2"
/>
  </div>
</div>
          {!preview ? (
            <div
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onClick={() => fileInputRef.current?.click()}
              className={cn(
                "relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center cursor-pointer transition-all duration-200 min-h-[320px]",
                dragging
                  ? "border-primary bg-[hsl(var(--surface-blue))] scale-[1.01]"
                  : "border-border hover:border-primary/50 bg-card hover:bg-[hsl(var(--surface-blue))/50]"
              )}
            >
              <input ref={fileInputRef} type="file" accept="image/*,.dcm" className="hidden" onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
              <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center mb-5 transition-all duration-200",
                dragging ? "bg-primary" : "bg-secondary"
              )}>
                <Upload className={cn("w-7 h-7 transition-colors", dragging ? "text-primary-foreground" : "text-muted-foreground")} />
              </div>
              <p className="text-base font-semibold text-foreground mb-1">
                {dragging ? "Drop to upload" : "Drag & drop mammogram here"}
              </p>
              <p className="text-sm text-muted-foreground mb-5">or click to browse files</p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <ImageIcon className="w-3.5 h-3.5" />
                <span>JPEG, PNG — max 50 MB</span>
              </div>
            </div>
          ) : (
            <div className="bg-card rounded-xl border border-border shadow-card overflow-hidden">
              <div className="flex items-center justify-between px-4 py-3 border-b border-border">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-[hsl(var(--surface-blue))] flex items-center justify-center">
                    <ImageIcon className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-foreground truncate max-w-[200px]">{file?.name}</p>
                    <p className="text-xs text-muted-foreground">{file ? (file.size / 1024 / 1024).toFixed(2) : 0} MB</p>
                  </div>
                </div>
                {!loading && (
                  <Button variant="ghost" size="icon" className="w-7 h-7" onClick={clearFile}>
                    <X className="w-4 h-4 text-muted-foreground" />
                  </Button>
                )}
              </div>
              {/* Image preview */}
              <div className="relative">
                <img src={preview} alt="Mammogram preview" className="w-full max-h-64 object-contain bg-foreground/5" />
                {loading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-background/60 backdrop-blur-sm">
                    <div className="text-center">
                      <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-2" />
                      <p className="text-sm font-medium text-foreground">Analyzing...</p>
                    </div>
                    {/* Scan line animation */}
                    <div className="absolute left-0 right-0 h-0.5 bg-primary/60 animate-scan-line top-0" />
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Progress steps */}
          {loading && (
            <div className="bg-card rounded-xl border border-border shadow-card p-5 space-y-4 animate-fade-in">
              <div className="flex items-center gap-3 mb-2">
                <Loader2 className="w-4 h-4 text-primary animate-spin" />
                <p className="text-sm font-semibold text-foreground">Processing mammogram...</p>
                <span className="ml-auto text-sm font-bold text-primary tabular-nums">{Math.min(Math.round(progress), 100)}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div className="h-full bg-primary rounded-full transition-all duration-300" style={{ width: `${Math.min(progress, 100)}%` }} />
              </div>
              <div className="grid grid-cols-2 gap-2 pt-1">
                {steps.map((step) => (
                  <div key={step.label} className={cn("flex items-center gap-2 text-xs", step.done ? "text-success" : "text-muted-foreground")}>
                    <div className={cn("w-1.5 h-1.5 rounded-full", step.done ? "bg-success" : "bg-muted-foreground/40")} />
                    {step.label}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Analyze button */}
          {preview && !loading && (
            <Button
              size="lg"
              className="w-full bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm gap-2 font-semibold animate-fade-in"
              onClick={handleAnalyze}
            >
              <Scan className="w-5 h-5" />
              Upload & Analyze
            </Button>
          )}

          {/* Info box */}
          {!preview && (
            <div className="flex gap-3 p-4 rounded-xl bg-[hsl(var(--surface-blue))] border border-primary/20">
              <AlertCircle className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
              <p className="text-sm text-primary/80">
                Ensure image is properly positioned and de-identified before upload. All analysis is performed locally with end-to-end encryption.
              </p>
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="lg:col-span-2 space-y-4">
          <FeedbackPanel active={loading} />
          
          {/* Guidelines card */}
          <div className="bg-card rounded-xl border border-border shadow-card p-5">
            <h3 className="font-semibold text-foreground mb-4 text-sm">Upload Guidelines</h3>
            <div className="space-y-3">
              {[
                { label: "Image format", value: "DICOM, JPEG, PNG" },
                { label: "Minimum resolution", value: "1024 × 1024 px" },
                { label: "Max file size", value: "50 MB" },
                { label: "Views accepted", value: "CC, MLO bilateral" },
                { label: "Patient info", value: "De-identified required" },
              ].map((g) => (
                <div key={g.label} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{g.label}</span>
                  <span className="text-foreground font-medium">{g.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
