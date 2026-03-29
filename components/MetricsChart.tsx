"use client";

import { VideoData } from "@/lib/types";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { formatNumber } from "./ChannelCard";
import {
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ComposedChart,
  Line,
  Legend
} from "recharts";

export function MetricsChart({ videos }: { videos: VideoData[] }) {
  if (!videos || videos.length === 0) return null;

  // Take up to 30 latest videos for the chart, reverse them so oldest is first (left to right time series)
  const chartData = [...videos]
    .sort((a, b) => new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime())
    .slice(-30)
    .map((v) => ({
      name: v.title.substring(0, 15) + "...",
      views: v.viewCount,
      engagement: v.engagementRate,
      date: new Date(v.publishedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" }),
    }));

  return (
    <Card className="border-border shadow-sm">
      <CardHeader>
        <CardTitle>View & Engagement Velocity</CardTitle>
        <CardDescription>Metrics across the last {chartData.length} uploaded videos</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="h-[350px] w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="oklch(0.65 0.24 265)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="oklch(0.65 0.24 265)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="oklch(1 0 0 / 10%)" />
              <XAxis 
                dataKey="date" 
                tickLine={false} 
                axisLine={false} 
                tick={{ fontSize: 12, fill: "oklch(1 0 0 / 40%)" }}
                dy={10}
              />
              <YAxis 
                yAxisId="left" 
                tickFormatter={(val) => formatNumber(val)} 
                tickLine={false} 
                axisLine={false}
                tick={{ fontSize: 12, fill: "oklch(1 0 0 / 40%)" }}
                dx={-10}
              />
              <YAxis 
                yAxisId="right" 
                orientation="right" 
                tickFormatter={(val) => `${val}%`} 
                tickLine={false} 
                axisLine={false}
                tick={{ fontSize: 12, fill: "oklch(1 0 0 / 40%)" }}
                dx={10}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: "oklch(0.14 0.008 265)", 
                  borderColor: "oklch(0.22 0.015 265)",
                  borderRadius: "8px",
                  boxShadow: "0 10px 15px -3px rgba(0,0,0,0.5)"
                }}
                itemStyle={{ color: "oklch(0.95 0 0)" }}
              />
              <Area 
                yAxisId="left"
                type="monotone" 
                dataKey="views" 
                stroke="oklch(0.65 0.24 265)" 
                strokeWidth={3}
                fillOpacity={1} 
                fill="url(#colorViews)" 
                name="Views"
              />
              <Line 
                yAxisId="right"
                type="monotone" 
                dataKey="engagement" 
                stroke="oklch(0.7 0.17 162)" 
                strokeWidth={2}
                dot={{ r: 3, fill: "oklch(0.7 0.17 162)" }} 
                activeDot={{ r: 6 }}
                name="Engagement %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
