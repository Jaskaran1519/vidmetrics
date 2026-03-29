"use client";

import { useAppDispatch, useAppSelector } from "@/lib/hooks";
import { setFilters } from "@/lib/features/videosSlice";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Search } from "lucide-react";

export function FilterBar() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.videos.filters);

  return (
    <div className="flex flex-col md:flex-row md:items-end gap-3 w-full lg:w-auto">
      <div className="relative w-full md:w-64 shrink-0">
        <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
        <Input 
          placeholder="Search videos..." 
          className="pl-9 h-11 sm:h-10 w-full"
          value={filters.search}
          onChange={(e) => dispatch(setFilters({ search: e.target.value }))}
        />
      </div>
      
      <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3 w-full md:w-auto flex-wrap sm:flex-nowrap">
        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <label className="text-xs font-medium text-muted-foreground hidden sm:block">Format</label>
          <Select 
            value={filters.videoType} 
            onValueChange={(val) => dispatch(setFilters({ videoType: val as any }))}
          >
            <SelectTrigger className="w-full sm:w-[120px] h-11 sm:h-10">
              <SelectValue placeholder="Format" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Any Format</SelectItem>
              <SelectItem value="long">Long Form</SelectItem>
              <SelectItem value="short">Short (1-10m)</SelectItem>
              <SelectItem value="shorts">Shorts</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <label className="text-xs font-medium text-muted-foreground hidden sm:block">Time Period</label>
          <Select 
            value={filters.timeRange} 
            onValueChange={(val) => dispatch(setFilters({ timeRange: val as any }))}
          >
            <SelectTrigger className="w-full sm:w-[120px] h-11 sm:h-10">
              <SelectValue placeholder="Time" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="year">Past Year</SelectItem>
              <SelectItem value="month">Past Month</SelectItem>
              <SelectItem value="week">Past Week</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 w-full sm:w-auto">
          <label className="text-xs font-medium text-muted-foreground hidden sm:block">Sort By</label>
          <Select 
            value={filters.sort} 
            onValueChange={(val) => dispatch(setFilters({ sort: val as any }))}
          >
            <SelectTrigger className="w-full sm:w-[140px] h-11 sm:h-10">
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="date">Latest</SelectItem>
              <SelectItem value="views">Top Views</SelectItem>
              <SelectItem value="engagement">Highest Eng.</SelectItem>
              <SelectItem value="viralScore">Viral Score</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </div>
  );
}
