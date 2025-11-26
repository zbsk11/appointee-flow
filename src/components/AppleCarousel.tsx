import { useState, useEffect, useCallback, useRef } from "react";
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
  const [isAnimating, setIsAnimating] = useState(false);

  const totalCards = cards.length;
  const cardWidth = 190;
  const cardGap = 16;

  const goToNext = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev + 1) % totalCards);
    setTimeout(() => setIsAnimating(false), 400);
  }, [totalCards, isAnimating]);

  const goToPrev = useCallback(() => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex((prev) => (prev - 1 + totalCards) % totalCards);
    setTimeout(() => setIsAnimating(false), 400);
  }, [totalCards, isAnimating]);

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

  // Get card index with wrapping
  const getCardIndex = (offset: number) => {
    return (currentIndex + offset + totalCards) % totalCards;
  };

  return (
    <div className="relative w-full">
      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        {/* Cards wrapper */}
        <div className="flex items-center justify-center h-[320px] relative">
          {/* Left Arrow */}
          <button
            onClick={() => handleArrowClick('prev')}
            className="absolute left-1 z-20 w-8 h-8 flex items-center justify-center text-gray-400 hover:text-gray-600 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Cards Track */}
          <div 
            className="flex items-center justify-center transition-transform duration-400 ease-out"
            style={{ gap: `${cardGap}px` }}
          >
            {/* Previous Card (partial, white overlay) */}
            <div 
              className="flex-shrink-0 overflow-hidden relative transition-all duration-400 ease-out"
              style={{ width: '45px', height: '280px' }}
            >
              <div 
                className="absolute right-0 h-full transition-all duration-400 ease-out"
                style={{ width: `${cardWidth}px`, transform: `translateX(${cardWidth - 45}px)` }}
              >
                {cards[getCardIndex(-1)].content}
              </div>
              {/* White overlay */}
              <div className="absolute inset-0 bg-white/65 pointer-events-none transition-opacity duration-400"></div>
            </div>

            {/* Current Card (centered, prominent, square) */}
            <div 
              className="flex-shrink-0 overflow-hidden shadow-xl z-10 transition-all duration-400 ease-out"
              style={{ width: `${cardWidth}px`, height: '280px' }}
            >
              {cards[currentIndex].content}
            </div>

            {/* Next Card (partial, white overlay) */}
            <div 
              className="flex-shrink-0 overflow-hidden relative transition-all duration-400 ease-out"
              style={{ width: '45px', height: '280px' }}
            >
              <div 
                className="absolute left-0 h-full transition-all duration-400 ease-out"
                style={{ width: `${cardWidth}px`, transform: `translateX(-${cardWidth - 45}px)` }}
              >
                {cards[getCardIndex(1)].content}
              </div>
              {/* White overlay */}
              <div className="absolute inset-0 bg-white/65 pointer-events-none transition-opacity duration-400"></div>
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
                if (!isAnimating) {
                  setIsAnimating(true);
                  setCurrentIndex(index);
                  setIsPlaying(false);
                  setTimeout(() => setIsAnimating(false), 400);
                }
              }}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentIndex 
                  ? 'bg-gray-800 w-4' 
                  : 'bg-gray-300 hover:bg-gray-400 w-2'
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