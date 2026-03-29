"use client";
import Link from "next/link";
import {
  BarChart3,
  Radar,
  TrendingUp,
  ArrowRight,
  Play,
  Zap,
  Eye,
  Search,
  ChevronRight,
} from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Background Grid + Glow */}
      <div className="fixed inset-0 pointer-events-none">
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage:
              "linear-gradient(oklch(0.65 0.24 265 / 30%) 1px, transparent 1px), linear-gradient(90deg, oklch(0.65 0.24 265 / 30%) 1px, transparent 1px)",
            backgroundSize: "60px 60px",
          }}
        />
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px] rounded-full bg-brand/10 blur-[120px] animate-glow" />
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-brand/5 blur-[100px]" />
      </div>

      {/* Navbar */}
      <nav className="relative z-50 glass-strong sticky top-0">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-brand flex items-center justify-center">
              <Play className="w-4 h-4 text-white fill-white" />
            </div>
            <span className="text-lg font-bold tracking-tight">VidMetrics</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link
              href="/sign-in"
              className={cn(
                buttonVariants({ variant: "ghost" }),
                "text-muted-foreground hover:text-foreground",
              )}
            >
              Sign In
            </Link>
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants(),
                "bg-brand hover:bg-brand-light text-white gap-1.5",
              )}
            >
              Get Started Free <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pt-24 pb-20 text-center">
        <div className="animate-slide-up">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-brand/30 bg-brand/10 text-brand-light text-sm mb-8">
            <Zap className="w-3.5 h-3.5" />
            YouTube Intelligence Platform
          </div>
          <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight leading-[1.1] mb-6">
            Decode Any Channel&apos;s{" "}
            <span className="bg-gradient-to-r from-brand-light via-brand to-[oklch(0.7_0.2_310)] bg-clip-text text-transparent animate-gradient">
              Growth Strategy
            </span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 leading-relaxed">
            Paste any YouTube channel URL and instantly unlock deep analytics —
            viral scores, engagement rates, competitor mapping, and content
            intelligence.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/sign-up"
              className={cn(
                buttonVariants({ size: "lg" }),
                "bg-brand hover:bg-brand-light text-white h-12 px-8 text-base gap-2",
              )}
            >
              Start Analyzing <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/sign-in"
              className={cn(
                buttonVariants({ size: "lg", variant: "outline" }),
                "h-12 px-8 text-base border-border/50 hover:bg-accent",
              )}
            >
              Sign In
            </Link>
          </div>
        </div>

        {/* Floating stat badges */}
        <div className="relative mt-20 max-w-4xl mx-auto">
          <div className="glass rounded-2xl p-8 border border-border/50">
            <div className="grid grid-cols-3 gap-8">
              <div
                className="text-center animate-float"
                style={{ animationDelay: "0s" }}
              >
                <div className="text-3xl font-bold text-brand-light">10M+</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Videos Analyzed
                </div>
              </div>
              <div
                className="text-center animate-float"
                style={{ animationDelay: "1s" }}
              >
                <div className="text-3xl font-bold text-emerald">50K+</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Channels Tracked
                </div>
              </div>
              <div
                className="text-center animate-float"
                style={{ animationDelay: "2s" }}
              >
                <div className="text-3xl font-bold text-amber">98%</div>
                <div className="text-sm text-muted-foreground mt-1">
                  Accuracy Rate
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Powerful Features for Content Strategists
          </h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Everything you need to understand, benchmark, and outperform the
            competition.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          {[
            {
              icon: BarChart3,
              title: "Channel Intelligence",
              description:
                "Deep-dive into any channel with subscriber trends, view analytics, engagement metrics, and content performance breakdowns.",
              color: "text-brand-light",
              bg: "bg-brand/10",
              border: "border-brand/20",
            },
            {
              icon: Radar,
              title: "Competitor Radar",
              description:
                "Discover competitors in your niche automatically. Compare metrics side-by-side and identify content gaps to exploit.",
              color: "text-emerald",
              bg: "bg-emerald/10",
              border: "border-emerald/20",
            },
            {
              icon: TrendingUp,
              title: "Smart Metrics",
              description:
                "Proprietary Viral Score algorithm combining velocity, engagement, and trend signals to surface breakthrough content.",
              color: "text-amber",
              bg: "bg-amber/10",
              border: "border-amber/20",
            },
          ].map((feature) => (
            <div
              key={feature.title}
              className={`group glass rounded-xl p-8 border ${feature.border} hover:border-opacity-50 transition-all duration-300 hover:-translate-y-1`}
            >
              <div
                className={`w-12 h-12 rounded-lg ${feature.bg} flex items-center justify-center mb-5`}
              >
                <feature.icon className={`w-6 h-6 ${feature.color}`} />
              </div>
              <h3 className="text-xl font-semibold mb-3">{feature.title}</h3>
              <p className="text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 py-24">
        <div className="text-center mb-16">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Three simple steps to powerful YouTube intelligence.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {[
            {
              step: "01",
              icon: Search,
              title: "Paste a Channel URL",
              description:
                "Drop any YouTube channel URL — we support @handles, channel IDs, and custom URLs.",
            },
            {
              step: "02",
              icon: Eye,
              title: "Get Instant Analytics",
              description:
                "We fetch real-time data from YouTube and compute viral scores, engagement rates, and trends.",
            },
            {
              step: "03",
              icon: TrendingUp,
              title: "Discover & Compare",
              description:
                "Find competitors automatically, benchmark your channel, and uncover winning strategies.",
            },
          ].map((item, idx) => (
            <div key={item.step} className="relative">
              <div className="glass rounded-xl p-8 border border-border/30 h-full">
                <div className="text-5xl font-black text-brand/20 mb-4">
                  {item.step}
                </div>
                <div className="w-10 h-10 rounded-lg bg-brand/10 flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-brand-light" />
                </div>
                <h3 className="text-lg font-semibold mb-2">{item.title}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
              {idx < 2 && (
                <div className="hidden md:flex absolute top-1/2 -right-4 -translate-y-1/2 z-20">
                  <ChevronRight className="w-6 h-6 text-brand/40" />
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 py-24">
        <div className="glass rounded-2xl p-12 text-center border border-brand/20">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">
            Ready to Unlock YouTube Intelligence?
          </h2>
          <p className="text-muted-foreground text-lg mb-8 max-w-lg mx-auto">
            Join thousands of creators and marketers using VidMetrics to grow
            faster.
          </p>
          <Link
            href="/sign-up"
            className={cn(
              buttonVariants({ size: "lg" }),
              "bg-brand hover:bg-brand-light text-white h-12 px-10 text-base gap-2",
            )}
          >
            Get Started Free <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 border-t border-border/30">
        <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-brand flex items-center justify-center">
              <Play className="w-3 h-3 text-white fill-white" />
            </div>
            <span className="font-semibold text-sm">VidMetrics</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} VidMetrics. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
