import { Link } from "react-router-dom";
import { Activity, Shield, Zap, BarChart3, ArrowRight, CheckCircle2, Brain, ImageIcon, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import heroIllustration from "@/assets/logo.jpeg";

const features = [
  {
    icon: Brain,
    title: "AI-Powered Analysis",
    description: "Deep learning models trained on millions of mammograms for precise density classification and quality assessment.",
  },
  {
    icon: Shield,
    title: "BI-RADS Classification",
    description: "Automated breast density scoring across all four BI-RADS categories with confidence scoring.",
  },
  {
    icon: Zap,
    title: "Real-Time Feedback",
    description: "Instant image quality assessment — blur, contrast, and positioning issues flagged before the patient leaves.",
  },
  {
    icon: BarChart3,
    title: "Audit & Reporting",
    description: "Comprehensive scan history, exportable PDF reports, and department-level analytics dashboards.",
  },
];



const steps = [
  { icon: ImageIcon, step: "01", title: "Upload Mammogram", description: "Drag and drop DICOM or JPEG images directly into the system." },
  { icon: Brain, step: "02", title: "AI Analysis", description: "Our model assesses image quality, density, and flags potential issues." },
  { icon: FileText, step: "03", title: "Review & Export", description: "Download structured reports with confidence scores and recommendations." },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navbar */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-sm border-b border-border">
        <div className="container mx-auto flex items-center justify-between h-16 px-6">
          <div className="flex items-center gap-2.5">
  <img
    src="/mammoai-logo-fixed.png"
    alt="MammoAI Logo"
    className="w-10 h-10 object-contain"
  />

  <span className="font-bold text-lg tracking-tight">
    MammoAI
  </span>
</div>
          <nav className="hidden md:flex items-center gap-8 text-sm text-muted-foreground">
            <a href="#features" className="hover:text-foreground transition-colors">Features</a>
            <a href="#how-it-works" className="hover:text-foreground transition-colors">How it Works</a>
          </nav>
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button variant="ghost" size="sm" className="hidden md:flex">
                 Sign In
               </Button>
            </Link>
             <Link to="/signup">
               <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm">
                 Get Started
                </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-gradient pt-20 pb-16 overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="animate-reveal-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 text-primary text-xs font-medium mb-6 border border-primary/20">
                <span className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                AI-ASSISTED MAMMOGRAM ANALYSIS
              </div>
              <h1 className="text-4xl lg:text-5xl font-bold text-foreground leading-[1.1] tracking-tight mb-5">
                AI for Smarter<br />
                <span className="text-primary">Breast Cancer</span><br />
                Screening
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed mb-8 max-w-[480px]">
                MammoAI improves mammogram quality assessment and BI-RADS density classification — helping radiographers catch issues before they reach the reading room.
              </p>
              <div className="flex flex-wrap gap-3 mb-8">
                <Link to="/login">
                  <Button size="lg" className="bg-primary text-primary-foreground hover:bg-primary/90 shadow-sm gap-2">
                    Open Dashboard <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="border-border gap-2">
                    Try Upload Demo
                  </Button>
                </Link>
              </div>
              <div className="flex flex-col gap-2">
                {["HIPAA compliant & encrypted at rest", "Works with standard DICOM + JPEG formats", "No EMR integration required"].map((item) => (
                  <div key={item} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <CheckCircle2 className="w-4 h-4 text-success flex-shrink-0" />
                    {item}
                  </div>
                ))}
              </div>
            </div>
            <div className="relative animate-reveal-fade" style={{ animationDelay: "200ms" }}>
              <div className="relative rounded-2xl overflow-hidden shadow-[0_20px_60px_hsl(211_72%_42%/0.18)] border border-border/50">
                <img src={heroIllustration} alt="MammoAI analyzing a mammogram scan" className="w-full object-cover" />
                {/* Floating stat cards */}
                <div className="absolute bottom-4 left-4 bg-card/95 backdrop-blur-sm rounded-xl p-3 shadow-card border border-border flex items-center gap-3">
                  
                  
                </div>
                
              </div>
            </div>
          </div>
        </div>
      </section>

      

      {/* Features */}
      <section id="features" className="py-20 bg-background">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-foreground tracking-tight mb-3">Built for Clinical Workflows</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">Every feature designed with radiographers and breast radiologists in mind.</p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-5 stagger-children">
            {features.map((f) => (
              <div key={f.title} className="bg-card rounded-xl p-6 border border-border shadow-card hover-lift animate-reveal-up">
                <div className="w-10 h-10 rounded-lg bg-[hsl(var(--surface-blue))] flex items-center justify-center mb-4">
                  <f.icon className="w-5 h-5 text-primary" />
                </div>
                <h3 className="font-semibold text-foreground mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 bg-secondary/40">
        <div className="container mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl font-bold text-foreground tracking-tight mb-3">Three Steps to Results</h2>
            <p className="text-muted-foreground max-w-xl mx-auto">From upload to structured report in under two seconds.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6 relative stagger-children">
            <div className="hidden md:block absolute top-10 left-[calc(16.5%+1.25rem)] right-[calc(16.5%+1.25rem)] h-px bg-border" />
            {steps.map((step) => (
              <div key={step.step} className="bg-card rounded-xl p-7 border border-border shadow-card text-center hover-lift animate-reveal-up">
                <div className="relative inline-flex mb-5">
                  <div className="w-14 h-14 rounded-xl bg-primary/10 flex items-center justify-center">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <span className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center">{step.step.slice(1)}</span>
                </div>
                <h3 className="font-semibold text-foreground mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{step.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 bg-background">
        <div className="container mx-auto px-6 text-center">
          <div className="max-w-2xl mx-auto bg-primary rounded-2xl p-12 shadow-[0_8px_32px_hsl(211_72%_42%/0.25)] animate-reveal-up">
            <h2 className="text-3xl font-bold text-primary-foreground mb-4">Ready to improve your screening workflow?</h2>
            <p className="text-primary-foreground/80 mb-8">Join radiology departments already using MammoAI to reduce repeat rates and improve density accuracy.</p>
            <Link to="/login">
              <Button size="lg" className="bg-card text-primary hover:bg-secondary shadow-sm font-semibold gap-2">
                Open MammoAI Dashboard <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-card border-t border-border py-8">
        <div className="container mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-primary flex items-center justify-center">
              <Activity className="w-3 h-3 text-primary-foreground" />
            </div>
            <span className="font-semibold text-foreground">MammoAI</span>
            <span>© 2025</span>
          </div>
          <p>For clinical use only. CE marked. ISO 13485 certified.</p>
        </div>
      </footer>
    </div>
  );
}
