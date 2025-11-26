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
        <div className="flex items-center justify-center h-[300px] relative">
          {/* Left Arrow */}
          <button
            onClick={() => handleArrowClick('prev')}
            className="absolute left-1 z-20 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Cards */}
          <div className="flex items-center justify-center">
            {/* Previous Card (partial, white overlay) */}
            <div className="flex-shrink-0 w-[50px] h-[260px] overflow-hidden relative">
              <div 
                className="absolute right-0 w-[220px] h-full"
                style={{ transform: 'translateX(170px)' }}
              >
                {cards[getPrevIndex()].content}
              </div>
              {/* White overlay */}
              <div className="absolute inset-0 bg-white/60 pointer-events-none"></div>
            </div>

            {/* Current Card (centered, prominent, square) */}
            <div className="flex-shrink-0 w-[220px] h-[260px] overflow-hidden shadow-xl transition-all duration-500 z-10 mx-2">
              {cards[currentIndex].content}
            </div>

            {/* Next Card (partial, white overlay) */}
            <div className="flex-shrink-0 w-[50px] h-[260px] overflow-hidden relative">
              <div 
                className="absolute left-0 w-[220px] h-full"
                style={{ transform: 'translateX(-170px)' }}
              >
                {cards[getNextIndex()].content}
              </div>
              {/* White overlay */}
              <div className="absolute inset-0 bg-white/60 pointer-events-none"></div>
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => handleArrowClick('next')}
            className="absolute right-1 z-20 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Next"
          >
            <ChevronRight className="w-5 h-5" />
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