interface IPhoneMockupProps {
  children: React.ReactNode;
  className?: string;
}

export const IPhoneMockup = ({ children, className = "" }: IPhoneMockupProps) => {
  return (
    <div className={`relative ${className}`}>
      {/* iPhone Frame */}
      <div className="relative bg-black rounded-t-[2.5rem] p-2 pt-2 pb-0">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
        
        {/* Screen */}
        <div className="relative bg-white rounded-t-[2rem] overflow-hidden">
          {children}
        </div>
      </div>
      
      {/* White fade gradient overlay - covers entire mockup including black borders */}
      <div className="absolute bottom-0 left-0 right-0 h-16 bg-gradient-to-t from-white via-white/90 to-transparent pointer-events-none z-20"></div>
    </div>
  );
};
