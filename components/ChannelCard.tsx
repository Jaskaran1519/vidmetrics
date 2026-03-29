import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ChannelData } from "@/lib/types";
import { Users, Eye, Video, MapPin, Calendar } from "lucide-react";

export function formatNumber(num: number): string {
  if (num >= 1e9) return (num / 1e9).toFixed(1) + "B";
  if (num >= 1e6) return (num / 1e6).toFixed(1) + "M";
  if (num >= 1e3) return (num / 1e3).toFixed(1) + "K";
  return num.toString();
}

export function ChannelCard({ channel }: { channel: ChannelData }) {
  if (!channel) return null;

  return (
    <Card className="overflow-hidden border-border/50 shadow-md">
      <div className="h-24 bg-gradient-to-r from-brand/20 via-brand-light/10 to-transparent relative">
        <div className="absolute -bottom-10 left-6">
          <Avatar className="w-20 h-20 border-4 border-card bg-card shadow-sm">
            <AvatarImage src={channel.thumbnail} alt={channel.title} />
            <AvatarFallback>{channel.title[0]}</AvatarFallback>
          </Avatar>
        </div>
      </div>
      <CardContent className="pt-12 pb-6 px-4 md:px-6">
        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6">
          <div className="space-y-3 flex-1">
            <div>
              <h2 className="text-2xl md:text-3xl font-bold">{channel.title}</h2>
              <div className="flex flex-wrap items-center gap-1.5 md:gap-2 text-xs md:text-sm text-muted-foreground mt-1">
                <span className="truncate max-w-[120px] sm:max-w-[200px] md:max-w-none">{channel.handle || "No Handle"}</span>
                {channel.country && channel.country !== "Unknown" && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1"><MapPin className="w-3.5 h-3.5" />{channel.country}</span>
                  </>
                )}
                <span>•</span>
                <span className="flex items-center gap-1 shrink-0"><Calendar className="w-3.5 h-3.5" />Joined {new Date(channel.publishedAt).getFullYear()}</span>
              </div>
            </div>
            
            <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">
              {channel.description || "No description provided."}
            </p>
            
            <div className="flex flex-wrap gap-2 pt-2">
              {channel.keywords.slice(0, 5).map((keyword, i) => (
                <Badge 
                  key={keyword} 
                  variant="secondary" 
                  className={`bg-secondary/50 hover:bg-secondary ${i >= 3 ? "hidden md:inline-flex" : ""}`}
                >
                  {keyword}
                </Badge>
              ))}
              {channel.keywords.length > 3 && (
                <Badge variant="outline" className="md:hidden">+{channel.keywords.length - 3} more</Badge>
              )}
              {channel.keywords.length > 5 && (
                <Badge variant="outline" className="hidden md:inline-flex">+{channel.keywords.length - 5} more</Badge>
              )}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 shrink-0 w-full lg:w-auto lg:min-w-[300px]">
            <div className="bg-card glass rounded-xl p-3 md:p-4 text-center border-border/50">
              <Users className="w-4 h-4 md:w-5 md:h-5 mx-auto text-brand-light mb-1 md:mb-2" />
              <div className="text-base md:text-xl font-bold">{formatNumber(channel.subscriberCount)}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">Subscribers</div>
            </div>
            <div className="bg-card glass rounded-xl p-3 md:p-4 text-center border-border/50">
              <Eye className="w-4 h-4 md:w-5 md:h-5 mx-auto text-emerald mb-1 md:mb-2" />
              <div className="text-base md:text-xl font-bold">{formatNumber(channel.viewCount)}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground whitespace-nowrap">Total Views</div>
            </div>
            <div className="bg-card glass rounded-xl p-3 md:p-4 text-center border-border/50">
              <Video className="w-4 h-4 md:w-5 md:h-5 mx-auto text-amber mb-1 md:mb-2" />
              <div className="text-base md:text-xl font-bold">{formatNumber(channel.videoCount)}</div>
              <div className="text-[10px] md:text-xs text-muted-foreground">Videos</div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
