export function AnimatedGradientBackground() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-0" style={{ maxHeight: '100vh' }}>
      {/* Rotating container */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 animate-slow-spin" style={{ width: '80vh', height: '80vh' }}>
        {/* Blue splash - smaller and more subtle */}
        <div 
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[280px] h-[400px] bg-gradient-to-br from-blue-400/35 to-transparent blur-3xl"
          style={{ 
            borderRadius: '45% 55% 60% 40% / 60% 50% 50% 40%',
            transform: 'translate(-50%, -5%) rotate(15deg)'
          }}
        />
        
        {/* Green splash - more subtle */}
        <div 
          className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[250px] h-[350px] bg-gradient-to-tl from-emerald-400/25 to-transparent blur-3xl"
          style={{ 
            borderRadius: '60% 40% 50% 50% / 55% 45% 55% 45%',
            transform: 'translate(-50%, 5%) rotate(-20deg)'
          }}
        />
      </div>
      
      {/* Fade out gradient at bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-white to-transparent" />
    </div>
  );
}