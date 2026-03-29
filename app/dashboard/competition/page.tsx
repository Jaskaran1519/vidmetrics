"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Radar, ArrowRight, ExternalLink, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchCompetitors, clearCompetitors } from "@/lib/features/competitorSlice";
import { formatNumber } from "@/components/ChannelCard";
import { Skeleton } from "@/components/ui/skeleton";

export default function CompetitionPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [inputVal, setInputVal] = useState("");

  const { sourceChannel, competitors, loading, error } = useAppSelector((state) => state.competitors);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputVal.trim()) return;

    dispatch(clearCompetitors());
    
    // Simple heuristic: if it looks like a URL or @handle, use url, otherwise keywords
    const isUrl = inputVal.includes("youtube.com") || inputVal.includes("youtu.be") || inputVal.startsWith("@") || inputVal.startsWith("UC");
    
    if (isUrl) {
      dispatch(fetchCompetitors({ url: inputVal }));
    } else {
      dispatch(fetchCompetitors({ keywords: inputVal }));
    }
  };

  const handleAnalyze = (channelId: string | undefined, handle: string | undefined) => {
    // If handle exists, prefer that, else channelId
    const target = handle ? `@${handle}` : channelId;
    if (target) {
      router.push(`/dashboard/research?url=${encodeURIComponent(target)}`);
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Competition Radar</h1>
          <p className="text-muted-foreground mt-1">
            Discover similar channels, analyze their strategies, and benchmark performance.
          </p>
        </div>
        
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center w-full lg:w-auto gap-2">
          <Input 
            placeholder="Channel URL, handle, or niche keywords..." 
            className="w-full lg:w-[350px] bg-card h-11 sm:h-10"
            value={inputVal}
            onChange={(e) => setInputVal(e.target.value)}
          />
          <Button type="submit" disabled={loading} className="h-11 sm:h-10 w-full sm:w-auto bg-brand hover:bg-brand-light text-white">
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Radar className="w-4 h-4 mr-2" />}
            Scan
          </Button>
        </form>
      </div>

      {error && (
        <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg">
          {error}
        </div>
      )}

      {!loading && !sourceChannel && competitors.length === 0 && !error && (
        <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-border rounded-xl bg-card/30">
          <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-6">
            <Radar className="w-8 h-8 text-brand" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Find Your Competitors</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            Enter your channel URL or a topic (e.g. &quot;tech reviews&quot;) to discover and compare against top competitors in your space.
          </p>
        </div>
      )}

      {loading && (
        <div className="space-y-6">
          <Skeleton className="h-16 w-full rounded-xl" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
            <Skeleton className="h-48 rounded-xl" />
          </div>
        </div>
      )}

      {!loading && competitors.length > 0 && (
        <div className="space-y-8 animate-in fade-in duration-500 fill-mode-both">
          
          {/* Comparison Bar (if source channel is present) */}
          {sourceChannel && (
            <div className="bg-card border border-border shadow-sm rounded-xl p-4 flex flex-col md:flex-row items-start md:items-center gap-6 overflow-x-auto">
              <div className="flex items-center gap-3 shrink-0">
                <Avatar className="w-10 h-10 border border-border">
                  <AvatarImage src={sourceChannel.thumbnail} />
                  <AvatarFallback>{sourceChannel.title[0]}</AvatarFallback>
                </Avatar>
                <div>
                  <div className="text-sm font-semibold truncate max-w-[150px]">{sourceChannel.title}</div>
                  <div className="text-[10px] text-brand-light uppercase tracking-wider font-bold">Your Baseline</div>
                </div>
              </div>

              <div className="hidden md:block h-10 w-px bg-border shrink-0" />
              <div className="block md:hidden w-full h-px bg-border shrink-0" />

              <div className="grid grid-cols-2 md:grid-cols-3 gap-6 md:gap-8 text-sm w-full md:w-auto">
                <div>
                  <div className="text-muted-foreground text-xs md:text-sm">Subscribers</div>
                  <div className="font-bold text-base">{formatNumber(sourceChannel.subscriberCount)}</div>
                </div>
                <div>
                  <div className="text-muted-foreground text-xs md:text-sm">Total Views</div>
                  <div className="font-bold text-base">{formatNumber(sourceChannel.viewCount)}</div>
                </div>
                <div className="col-span-2 md:col-span-1">
                  <div className="text-muted-foreground text-xs md:text-sm">Avg. Views/Video</div>
                  <div className="font-bold text-base">{formatNumber(Math.round(sourceChannel.viewCount / Math.max(1, sourceChannel.videoCount)))}</div>
                </div>
              </div>
            </div>
          )}

          {/* Competitors Grid */}
          <div>
            <h2 className="text-xl md:text-2xl font-bold mb-4">Discovered Competitors ({competitors.length})</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
              {competitors.map((comp) => (
                <Card key={comp.id} className="bg-card hover:bg-accent/10 transition-colors border-border/50 group">
                  <CardContent className="p-4 md:p-6">
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <Avatar className="w-12 h-12 border-2 border-background shadow-sm">
                          <AvatarImage src={comp.thumbnail} />
                          <AvatarFallback>{comp.title[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold line-clamp-1 group-hover:text-brand transition-colors" title={comp.title}>
                            {comp.title}
                          </h3>
                          <div className="flex items-center gap-1.5 mt-0.5">
                            <a 
                              href={`https://youtube.com/${comp.handle || "channel/" + comp.id}`} 
                              target="_blank" 
                              rel="noreferrer"
                              className="text-xs text-muted-foreground flex items-center hover:text-foreground hover:underline"
                            >
                              {comp.handle || comp.id} <ExternalLink className="w-3 h-3 ml-1" />
                            </a>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-5 w-5 hover:bg-transparent rounded-sm"
                              onClick={() => navigator.clipboard.writeText(`https://youtube.com/${comp.handle || "channel/" + comp.id}`)}
                              title="Copy URL"
                            >
                              <Copy className="w-3 h-3 text-muted-foreground hover:text-foreground" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-y-4 gap-x-2 text-sm mb-6">
                      <div>
                        <div className="text-muted-foreground text-xs mb-0.5">Subscribers</div>
                        <div className="font-semibold">{formatNumber(comp.subscriberCount)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-xs mb-0.5">Avg. Views</div>
                        <div className="font-semibold">{formatNumber(comp.avgViewsPerVideo)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-xs mb-0.5">Total Videos</div>
                        <div className="font-medium">{formatNumber(comp.videoCount)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground text-xs mb-0.5">Frequency</div>
                        <div className="font-medium">{comp.postingFrequency}</div>
                      </div>
                    </div>

                    <Button 
                      variant="secondary" 
                      className="w-full bg-secondary/50 hover:bg-brand hover:text-white transition-colors gap-2"
                      onClick={() => handleAnalyze(comp.id, comp.handle)}
                    >
                      Analyze Channel <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

        </div>
      )}
    </div>
  );
}
