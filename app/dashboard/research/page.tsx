"use client";

import { useCallback, useEffect, useState, useRef, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Search, Loader2, Video, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { fetchChannel, clearChannel } from "@/lib/features/channelSlice";
import { fetchVideos, clearVideos } from "@/lib/features/videosSlice";
import { ChannelCard } from "@/components/ChannelCard";
import { FilterBar } from "@/components/FilterBar";
import { VideoTable } from "@/components/VideoTable";
import { MetricsChart } from "@/components/MetricsChart";
import { BestTimeToPost } from "@/components/BestTimeToPost";
import { Skeleton } from "@/components/ui/skeleton";

function ResearchContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const [urlInput, setUrlInput] = useState("");

  const { channel, loading: channelLoading, error: channelError } = useAppSelector((state) => state.channel);
  const { filteredVideos, loading: videosLoading, loadingMore, videos, nextPageToken } = useAppSelector((state) => state.videos);

  const observerTarget = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && nextPageToken && !loadingMore && channel?.uploadsPlaylistId) {
          dispatch(fetchVideos({ playlistId: channel.uploadsPlaylistId, pageToken: nextPageToken }));
        }
      },
      { threshold: 0.1 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => observer.disconnect();
  }, [nextPageToken, loadingMore, channel?.uploadsPlaylistId, dispatch]);

  const exportToCsv = () => {
    if (!filteredVideos.length) return;
    
    const headers = ["Title", "Date", "Duration", "Views", "Likes", "Comments", "Engagement Rate", "Viral Score", "URL"];
    const rows = filteredVideos.map(v => [
      `"${v.title.replace(/"/g, '""')}"`,
      v.publishedAt,
      v.duration,
      v.viewCount,
      v.likeCount,
      v.commentCount,
      `${v.engagementRate}%`,
      v.viralScore,
      `"https://youtube.com/watch?v=${v.id}"`
    ]);
    
    const csvContent = [headers.join(","), ...rows.map(r => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("download", `${channel?.title || 'videos'}_export.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const urlFromQuery = searchParams.get("url");
  const lastFetchedRef = useRef<string | null>(null);

  useEffect(() => {
    if (urlFromQuery && urlFromQuery !== lastFetchedRef.current) {
      lastFetchedRef.current = urlFromQuery;
      setUrlInput(urlFromQuery);
      
      dispatch(clearChannel());
      dispatch(clearVideos());

      dispatch(fetchChannel(urlFromQuery)).then((resultAction) => {
        if (fetchChannel.fulfilled.match(resultAction)) {
          const channelData = resultAction.payload;
          if (channelData.uploadsPlaylistId) {
            dispatch(fetchVideos({ playlistId: channelData.uploadsPlaylistId }));
          }
        }
      });
    }
  }, [urlFromQuery, dispatch]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;
    
    if (urlFromQuery !== urlInput) {
      router.push(`/dashboard/research?url=${encodeURIComponent(urlInput)}`);
    } else {
      // Force refetch on exact same search
      lastFetchedRef.current = urlInput;
      dispatch(clearChannel());
      dispatch(clearVideos());

      dispatch(fetchChannel(urlInput)).then((resultAction) => {
        if (fetchChannel.fulfilled.match(resultAction)) {
          const channelData = resultAction.payload;
          if (channelData.uploadsPlaylistId) {
            dispatch(fetchVideos({ playlistId: channelData.uploadsPlaylistId }));
          }
        }
      });
    }
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      {/* Header & Search */}
      <div className="flex flex-col lg:flex-row gap-4 lg:items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Channel Research</h1>
          <p className="text-muted-foreground mt-1">
            Analyze deeply any YouTube channel metrics and video performance.
          </p>
        </div>
        
        <form onSubmit={onSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center w-full lg:w-auto gap-2">
          <Input 
            placeholder="Paste channel URL or @handle..." 
            className="w-full lg:w-[350px] bg-card h-11 sm:h-10"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
          />
          <Button type="submit" disabled={channelLoading || videosLoading} className="h-11 sm:h-10 w-full sm:w-auto bg-brand hover:bg-brand-light text-white">
            {channelLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Search className="w-4 h-4 mr-2" />}
            Analyze
          </Button>
        </form>
      </div>

      {channelError && (
        <div className="p-4 bg-destructive/10 text-destructive border border-destructive/20 rounded-lg">
          {channelError}
        </div>
      )}

      {!channel && !channelLoading && !channelError && (
        <div className="flex flex-col items-center justify-center p-16 text-center border border-dashed border-border rounded-xl bg-card/30">
          <div className="w-16 h-16 rounded-full bg-brand/10 flex items-center justify-center mb-6">
            <Video className="w-8 h-8 text-brand" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Ready to unlock insights</h3>
          <p className="text-muted-foreground max-w-sm mb-6">
            Paste a competitor&apos;s YouTube URL above to view their engagement stats, top videos, and viral content strategies.
          </p>
        </div>
      )}

      {channelLoading && (
        <div className="space-y-6">
          <Skeleton className="h-48 w-full rounded-xl" />
          <div className="grid grid-cols-4 gap-4">
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
            <Skeleton className="h-32 rounded-xl" />
          </div>
        </div>
      )}

      {channel && !channelLoading && (
        <div className="space-y-8 animate-in fade-in duration-500 delay-150 fill-mode-both">
          <ChannelCard channel={channel} />
          
          <div className="space-y-4">
            <h2 className="text-xl font-bold">Performance Analytics</h2>
            {videosLoading && videos.length === 0 ? (
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 <Skeleton className="h-[400px] w-full lg:col-span-2 rounded-xl" />
                 <Skeleton className="h-[400px] w-full lg:col-span-1 rounded-xl" />
               </div>
            ) : videos.length > 0 ? (
               <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                 <div className="lg:col-span-2">
                   <MetricsChart videos={filteredVideos} />
                 </div>
                 <div className="lg:col-span-1">
                   <BestTimeToPost videos={filteredVideos} />
                 </div>
               </div>
            ) : null}
          </div>

          <div className="space-y-4">
             <div className="flex flex-col md:flex-row justify-between items-center gap-4">
               <div className="flex items-center gap-4">
                 <h2 className="text-xl font-bold">Videos ({filteredVideos.length})</h2>
                 {filteredVideos.length > 0 && (
                   <Button variant="outline" size="sm" onClick={exportToCsv} className="h-8 gap-1.5 font-medium border-border/50 text-muted-foreground hover:text-foreground">
                     <Download className="w-3.5 h-3.5" />
                     Export CSV
                   </Button>
                 )}
               </div>
               <FilterBar />
             </div>
             
             {videosLoading && videos.length === 0 ? (
               <div className="space-y-4">
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
                  <Skeleton className="h-16 w-full" />
               </div>
             ) : (
                <div className="space-y-4">
                  <VideoTable videos={filteredVideos} />
                  
                  {/* Infinite Load Triggers */}
                  {nextPageToken && (
                    <div ref={observerTarget} className="flex justify-center py-6">
                      {loadingMore ? (
                        <div className="flex items-center gap-2 text-muted-foreground bg-muted/50 px-4 py-2 rounded-full">
                          <Loader2 className="w-4 h-4 animate-spin" />
                          <span className="text-sm font-medium">Loading more videos...</span>
                        </div>
                      ) : (
                        <div className="h-10" />
                      )}
                    </div>
                  )}
                </div>
             )}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ResearchPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-[50vh] items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-brand" />
      </div>
    }>
      <ResearchContent />
    </Suspense>
  );
}
