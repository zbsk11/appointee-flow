import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

interface CalendarLoadingSkeletonProps {
  view: "day" | "week" | "month";
}

export function CalendarLoadingSkeleton({ view }: CalendarLoadingSkeletonProps) {
  if (view === "month") {
    return (
      <div className="animate-fade-in">
        {/* Month grid skeleton */}
        <div className="grid grid-cols-7 gap-1">
          {/* Day headers */}
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={`header-${i}`} className="p-2 text-center">
              <Skeleton className="h-4 w-8 mx-auto" />
            </div>
          ))}
          {/* Calendar cells */}
          {Array.from({ length: 35 }).map((_, i) => (
            <div 
              key={`cell-${i}`} 
              className="min-h-[80px] p-2 border border-border/50 rounded-lg"
            >
              <Skeleton className="h-5 w-5 mb-2" />
              {/* Random appointments */}
              {Math.random() > 0.6 && (
                <Skeleton 
                  className="h-4 w-full mb-1" 
                  style={{ animationDelay: `${i * 30}ms` }}
                />
              )}
              {Math.random() > 0.7 && (
                <Skeleton 
                  className="h-4 w-3/4" 
                  style={{ animationDelay: `${i * 30 + 100}ms` }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (view === "week") {
    return (
      <div className="animate-fade-in">
        {/* Week header */}
        <div className="grid grid-cols-8 gap-1 mb-2">
          <div className="w-16" /> {/* Time column spacer */}
          {Array.from({ length: 7 }).map((_, i) => (
            <div key={`day-${i}`} className="text-center p-2">
              <Skeleton className="h-3 w-8 mx-auto mb-1" />
              <Skeleton className="h-8 w-8 rounded-full mx-auto" />
            </div>
          ))}
        </div>
        
        {/* Time slots with loading appointments */}
        <div className="relative">
          {Array.from({ length: 12 }).map((_, rowIdx) => (
            <div key={`row-${rowIdx}`} className="grid grid-cols-8 gap-1">
              {/* Time label */}
              <div className="w-16 py-3 pr-2 flex justify-end">
                <Skeleton 
                  className="h-4 w-10" 
                  style={{ animationDelay: `${rowIdx * 50}ms` }}
                />
              </div>
              {/* Day columns */}
              {Array.from({ length: 7 }).map((_, colIdx) => (
                <div 
                  key={`slot-${rowIdx}-${colIdx}`} 
                  className="h-16 border-t border-border/30 relative"
                >
                  {/* Random appointment blocks */}
                  {((rowIdx === 2 && colIdx === 1) || 
                    (rowIdx === 4 && colIdx === 3) || 
                    (rowIdx === 6 && colIdx === 5) ||
                    (rowIdx === 3 && colIdx === 0) ||
                    (rowIdx === 5 && colIdx === 4)) && (
                    <div 
                      className={cn(
                        "absolute inset-x-1 rounded-lg overflow-hidden",
                        rowIdx % 2 === 0 ? "top-1 h-[120px]" : "top-1 h-[60px]"
                      )}
                      style={{ animationDelay: `${(rowIdx + colIdx) * 40}ms` }}
                    >
                      <Skeleton className="h-full w-full" />
                    </div>
                  )}
                </div>
              ))}
            </div>
          ))}
          
          {/* Shimmer overlay effect */}
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            <div 
              className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
              style={{
                background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.1), transparent)',
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  // Day view
  return (
    <div className="animate-fade-in">
      {/* Day header */}
      <div className="text-center p-4 mb-4">
        <Skeleton className="h-6 w-32 mx-auto mb-2" />
        <Skeleton className="h-4 w-24 mx-auto" />
      </div>
      
      {/* Time slots */}
      <div className="relative">
        {Array.from({ length: 14 }).map((_, i) => (
          <div key={`slot-${i}`} className="flex gap-4 border-t border-border/30">
            {/* Time label */}
            <div className="w-16 py-4 flex justify-end">
              <Skeleton 
                className="h-4 w-12" 
                style={{ animationDelay: `${i * 40}ms` }}
              />
            </div>
            {/* Slot content */}
            <div className="flex-1 py-2 min-h-[64px] relative">
              {/* Random appointment blocks */}
              {(i === 2 || i === 5 || i === 8 || i === 11) && (
                <div 
                  className="absolute inset-x-2 top-1 rounded-lg overflow-hidden"
                  style={{ 
                    height: i === 5 ? '120px' : '56px',
                    animationDelay: `${i * 50}ms` 
                  }}
                >
                  <Skeleton className="h-full w-full" />
                </div>
              )}
            </div>
          </div>
        ))}
        
        {/* Shimmer overlay */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div 
            className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite]"
            style={{
              background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.08), transparent)',
            }}
          />
        </div>
      </div>
    </div>
  );
}
