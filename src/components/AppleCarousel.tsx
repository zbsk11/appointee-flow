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
  const [translateX, setTranslateX] = useState(0);

  const totalCards = cards.length;
  const cardWidth = 190;
  const cardGap = 16;
  const slideDistance = cardWidth + cardGap;

  // Calculate translateX based on current index
  useEffect(() => {
    setTranslateX(-currentIndex * slideDistance);
  }, [currentIndex, slideDistance]);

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

  // Create extended cards array for infinite scroll illusion
  const extendedCards = [...cards, ...cards, ...cards];
  const centerOffset = cards.length;

  return (
    <div className="relative w-full">
      {/* Carousel Container */}
      <div className="relative overflow-hidden">
        {/* Cards wrapper */}
        <div className="flex items-center justify-center h-[320px] relative">
          {/* Left Arrow */}
          <button
            onClick={() => handleArrowClick('prev')}
            className="absolute left-1 z-20 w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 transition-colors"
            aria-label="Previous"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>

          {/* Cards Track Container */}
          <div className="overflow-hidden" style={{ width: `${cardWidth + 90 + cardGap * 2}px` }}>
            <div 
              className="flex items-center transition-transform duration-500 ease-out"
              style={{ 
                gap: `${cardGap}px`,
                transform: `translateX(${translateX + (centerOffset * slideDistance) + 45 + cardGap}px)`
              }}
            >
              {extendedCards.map((card, index) => {
                const isCenter = index === currentIndex + centerOffset;
                const isVisible = Math.abs(index - (currentIndex + centerOffset)) <= 1;
                
                return (
                  <div 
                    key={`${card.id}-${index}`}
                    className="flex-shrink-0 relative transition-all duration-500 ease-out"
                    style={{ 
                      width: `${cardWidth}px`, 
                      height: '280px',
                      opacity: isVisible ? 1 : 0
                    }}
                  >
                    <div className="w-full h-full overflow-hidden">
                      {card.content}
                    </div>
                    {/* White overlay for non-center cards */}
                    {!isCenter && (
                      <div className="absolute inset-0 bg-white/60 pointer-events-none transition-opacity duration-500"></div>
                    )}
                    {/* Shadow for center card */}
                    {isCenter && (
                      <div className="absolute inset-0 shadow-xl pointer-events-none" style={{ boxShadow: '0 10px 40px rgba(0,0,0,0.15)' }}></div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => handleArrowClick('next')}
            className="absolute right-1 z-20 w-8 h-8 flex items-center justify-center text-gray-600 hover:text-gray-800 transition-colors"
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