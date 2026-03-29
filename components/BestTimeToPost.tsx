"use client";

import { useMemo } from "react";
import { VideoData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatNumber } from "./ChannelCard";
import { CalendarClock } from "lucide-react";

export function BestTimeToPost({ videos }: { videos: VideoData[] }) {
  const daysAnalytics = useMemo(() => {
    if (!videos || videos.length === 0) return null;

    // Group videos by day of week
    const daysContent = [
      { day: "Sun", videos: [] as VideoData[], totalViews: 0 },
      { day: "Mon", videos: [] as VideoData[], totalViews: 0 },
      { day: "Tue", videos: [] as VideoData[], totalViews: 0 },
      { day: "Wed", videos: [] as VideoData[], totalViews: 0 },
      { day: "Thu", videos: [] as VideoData[], totalViews: 0 },
      { day: "Fri", videos: [] as VideoData[], totalViews: 0 },
      { day: "Sat", videos: [] as VideoData[], totalViews: 0 },
    ];

    // Limit analysis to the top performing videos to filter out noise, or simply take the top 50,
    // or take all but compute average instead of just totals. We'll use averages to be fair to all days.
    videos.forEach((video) => {
      const date = new Date(video.publishedAt);
      const dayIndex = date.getDay();
      daysContent[dayIndex].videos.push(video);
      daysContent[dayIndex].totalViews += video.viewCount;
    });

    const calculatedDays = daysContent.map((d) => ({
      day: d.day,
      count: d.videos.length,
      avgViews: d.videos.length > 0 ? d.totalViews / d.videos.length : 0,
    }));

    // Find the maximum average to scale the bars
    const maxAvg = Math.max(...calculatedDays.map((d) => d.avgViews));
    const bestDay = calculatedDays.reduce((prev, current) => (prev.avgViews > current.avgViews ? prev : current), calculatedDays[0]);

    // Shift array to start from Monday instead of Sunday for better UX
    const shiftedDays = [...calculatedDays.slice(1), calculatedDays[0]];

    return {
      stats: shiftedDays,
      maxAvg,
      bestDay,
    };
  }, [videos]);

  if (!daysAnalytics || daysAnalytics.maxAvg === 0) return null;

  return (
    <Card className="border-border shadow-sm h-full flex flex-col">
      <CardHeader className="pb-4">
        <CardTitle className="flex items-center gap-2">
          <CalendarClock className="w-5 h-5 text-brand" /> Best Time to Post
        </CardTitle>
        <CardDescription>Average views by upload day</CardDescription>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col justify-center">
        <div className="space-y-4">
          {daysAnalytics.stats.map((stat) => {
            const isBest = stat.day === daysAnalytics.bestDay.day;
            const percentage = stat.avgViews > 0 ? (stat.avgViews / daysAnalytics.maxAvg) * 100 : 0;

            return (
              <div key={stat.day} className="flex items-center gap-3">
                <div className={`w-8 text-xs font-semibold ${isBest ? "text-brand" : "text-muted-foreground"}`}>
                  {stat.day}
                </div>
                
                <div className="flex-1 h-2 bg-secondary rounded-full overflow-hidden flex items-center">
                  <div 
                    className={`h-full rounded-full transition-all duration-1000 ${isBest ? "bg-brand" : "bg-muted-foreground/30"}`}
                    style={{ width: `${Math.max(percentage, 2)}%` }} // Minimum width so even 0 has a tiny dot or we just let it be small
                  />
                </div>
                
                <div className={`w-14 text-right text-xs font-medium ${isBest ? "text-brand" : "text-muted-foreground"}`}>
                  {stat.avgViews > 0 ? formatNumber(Math.round(stat.avgViews)) : "-"}
                </div>
              </div>
            );
          })}
        </div>
        
        <div className="mt-6 p-4 rounded-lg bg-brand/5 border border-brand/10">
          <p className="text-sm font-medium text-foreground">
            💡 Best to upload on <span className="text-brand font-bold">{daysAnalytics.bestDay.day}days</span>
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Videos uploaded on {daysAnalytics.bestDay.day}days average <strong className="text-brand/80">{formatNumber(Math.round(daysAnalytics.bestDay.avgViews))}</strong> views, the highest performing day overall.
          </p>
        </div>
      </CardContent>
    </Card>
  );
}
