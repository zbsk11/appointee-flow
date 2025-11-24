export function AnimatedGradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" style={{ maxHeight: '100vh' }}>
      {/* Rotating container */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-slow-spin" style={{ width: '100vh', height: '100vh' }}>
        {/* Blue splash - top position */}
        <div 
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-gradient-to-br from-blue-400/50 to-transparent rounded-full blur-3xl"
        />
        
        {/* Green splash - bottom position (opposite) */}
        <div 
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-gradient-to-tl from-green-400/50 to-transparent rounded-full blur-3xl"
        />
      </div>
      
      {/* Fade out gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}
