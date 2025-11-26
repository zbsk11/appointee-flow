import { useState, useEffect, useCallback } from "react";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";

interface CarouselCard {
  id: string;
  content: React.ReactNode;
}

interface AppleCarouselProps {
  cards: CarouselCard[];
  autoPlayInterval?: number;
}

export function AppleCarousel({ cards, autoPlayInterval = 4000 }: AppleCarouselProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const totalCards = cards.length;

  const goToNext = useCallback(() => {
    setCurrentIndex((prev) => (prev + 1) % totalCards);
  }, [totalCards]);

  const goToPrev = useCallback(() => {
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards);
  }, [totalCards]);

  const handleArrowClick = (direction: 'prev' | 'next') => {
    setIsPlaying(false);
    if (direction === 'prev') {
      goToPrev();
    } else {
      goToNext();
    }
  };

  const togglePlayPause = () => {
    setIsPlaying((prev) => !prev);
  };

  // Auto-scroll effect
  useEffect(() => {
    if (!isPlaying) return;

    const interval = setInterval(() => {
      goToNext();
    }, autoPlayInterval);

    return () => clearInterval(interval);
  }, [isPlaying, goToNext, autoPlayInterval]);

  // Get indices for visible cards (prev, current, next)
  const getPrevIndex = () => (currentIndex - 1 + totalCards) % totalCards;
  const getNextIndex = () => (currentIndex + 1) % totalCards;

  return (
    <div className="relative w-full">
      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        {/* Cards wrapper */}
        <div className="flex items-center justify-center h-[360px] relative">
          {/* Left Arrow */}
          <button
            onClick={() => handleArrowClick('prev')}
            className="absolute left-0 z-20 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Cards */}
          <div className="flex items-center justify-center gap-3 px-10">
            {/* Previous Card (faded, partial) */}
            <div 
              className="flex-shrink-0 w-[60px] h-[300px] rounded-[20px] overflow-hidden opacity-40 scale-90 transition-all duration-500 pointer-events-none"
              style={{ 
                transform: 'translateX(20px)',
                filter: 'blur(1px)'
              }}
            >
              <div className="w-[280px] h-full origin-right scale-[0.214]">
                {cards[getPrevIndex()].content}
              </div>
            </div>

            {/* Current Card (centered, prominent) */}
            <div 
              className="flex-shrink-0 w-[280px] h-[340px] rounded-[20px] overflow-hidden shadow-2xl transition-all duration-500 z-10"
            >
              {cards[currentIndex].content}
            </div>

            {/* Next Card (faded, partial) */}
            <div 
              className="flex-shrink-0 w-[60px] h-[300px] rounded-[20px] overflow-hidden opacity-40 scale-90 transition-all duration-500 pointer-events-none"
              style={{ 
                transform: 'translateX(-20px)',
                filter: 'blur(1px)'
              }}
            >
              <div className="w-[280px] h-full origin-left scale-[0.214]">
                {cards[getNextIndex()].content}
              </div>
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => handleArrowClick('next')}
            className="absolute right-0 z-20 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-6 h-6" />
          </button>
        </div>
      </div>

      {/* Dots & Play/Pause */}
      <div className="flex items-center justify-center gap-3 mt-6">
        {/* Dots */}
        <div className="flex items-center gap-1.5">
          {cards.map((_, index) => (
            <button
              key={index}
              onClick={() => {
                setCurrentIndex(index);
                setIsPlaying(false);
              }}
              className={`w-2 h-2 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-gray-800 w-4' 
                  : 'bg-gray-300 hover:bg-gray-400'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>

        {/* Play/Pause Button */}
        <button
          onClick={togglePlayPause}
          className="w-7 h-7 rounded-full bg-gray-100 flex items-center justify-center hover:bg-gray-200 transition-colors ml-2"
          aria-label={isPlaying ? 'Pause' : 'Play'}
        >
          {isPlaying ? (
            <Pause className="w-3 h-3 text-gray-600" />
          ) : (
            <Play className="w-3 h-3 text-gray-600 ml-0.5" />
          )}
        </button>
      </div>
    </div>
  );
}