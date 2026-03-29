"use client";

import { VideoData } from "@/lib/types";
import { formatNumber } from "./ChannelCard";
import { Badge } from "@/components/ui/badge";
import { Flame, Clock, ThumbsUp, MessageSquare, Info } from "lucide-react";
import Image from "next/image";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

export function VideoTable({ videos }: { videos: VideoData[] }) {
  if (!videos || videos.length === 0) {
    return (
      <div className="p-8 text-center text-muted-foreground border border-border rounded-xl">
        No videos found matching filters.
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border overflow-hidden bg-card">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/50 hover:bg-muted/50">
            <TableHead className="w-[45%] md:w-[45%]">Video</TableHead>
            <TableHead className="text-right">Views</TableHead>
            <TableHead className="text-right hidden sm:table-cell w-[18%]">
              <TooltipProvider delay={200}>
                <Tooltip>
                  <TooltipTrigger className="flex items-center justify-end gap-1.5 w-full cursor-help hover:text-foreground transition-colors">
                    Eng. Rate <Info className="w-3.5 h-3.5 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[220px] text-center" align="end">
                    <p>Percentage of viewers who liked or commented. A higher rate means the audience is strongly interacting with the content.</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </TableHead>
            <TableHead className="text-right">
              <TooltipProvider delay={200}>
                <Tooltip>
                  <TooltipTrigger className="flex items-center justify-end gap-1.5 w-full cursor-help hover:text-foreground transition-colors">
                    Viral Score <Info className="w-3.5 h-3.5 text-brand" />
                  </TooltipTrigger>
                  <TooltipContent className="max-w-[250px] text-center" align="end">
                    <p>A 0-100 score showing how "hot" a video is. It balances recent view speed (70%) with how engaged the viewers are (30%).</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            </TableHead>
            <TableHead className="hidden md:table-cell w-[15%]">Published</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {videos.map((video) => (
            <TableRow key={video.id} className="group transition-colors hover:bg-accent/50 h-[80px] sm:h-auto">
              <TableCell className="font-medium px-2 sm:px-4 py-3 sm:py-2">
                <div className="flex items-start gap-3 sm:gap-4">
                  <div className="relative w-24 sm:w-32 shrink-0 aspect-video rounded-md overflow-hidden bg-muted group-hover:ring-2 ring-brand ring-offset-1 ring-offset-background transition-all">
                    <Image 
                      src={video.thumbnail} 
                      alt={video.title}
                      fill
                      className="object-cover"
                    />
                    <div className="absolute bottom-1 right-1 bg-black/80 px-1.5 py-0.5 rounded text-[10px] text-white font-medium">
                      {video.duration}
                    </div>
                  </div>
                  <div className="flex flex-col gap-1 min-w-0">
                    <a href={`https://youtube.com/watch?v=${video.id}`} target="_blank" rel="noreferrer" className="text-sm font-semibold line-clamp-2 hover:text-brand transition-colors">
                      {video.title}
                    </a>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                      <span className="flex items-center gap-1"><ThumbsUp className="w-3 h-3" /> {formatNumber(video.likeCount)}</span>
                      <span className="flex items-center gap-1"><MessageSquare className="w-3 h-3" /> {formatNumber(video.commentCount)}</span>
                      {video.isTrending && (
                         <Badge variant="secondary" className="h-4 px-1 text-[10px] bg-amber/20 text-amber-500 hover:bg-amber/20">
                           <Flame className="w-2.5 h-2.5 mr-0.5" /> Trending
                         </Badge>
                      )}
                    </div>
                  </div>
                </div>
              </TableCell>
              <TableCell className="text-right font-medium px-2 sm:px-4">
                {formatNumber(video.viewCount)}
                <div className="text-[10px] text-muted-foreground truncate max-w-[50px] sm:max-w-none ml-auto">
                  {video.viralVelocity}/day
                </div>
              </TableCell>
              <TableCell className="text-right font-medium text-emerald-500 hidden sm:table-cell">
                {video.engagementRate}%
              </TableCell>
              <TableCell className="text-right px-2 sm:px-4">
                <div className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-brand/10 text-brand font-bold text-sm">
                  {video.viralScore}
                </div>
              </TableCell>
              <TableCell className="text-muted-foreground text-sm hidden md:table-cell">
                <div className="flex items-center gap-1.5 whitespace-nowrap">
                  <Clock className="w-3.5 h-3.5" />
                  {new Date(video.publishedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
