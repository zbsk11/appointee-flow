interface IPhoneMockupProps {
  children: React.ReactNode;
  className?: string;
}

export const IPhoneMockup = ({ children, className = "" }: IPhoneMockupProps) => {
  return (
    <div className={`relative ${className}`}>
      {/* iPhone Frame */}
      <div className="relative bg-black rounded-t-[2.5rem] p-1.5 pt-1.5 pb-0 shadow-[0_-8px_24px_-8px_rgba(0,0,0,0.15),0_0_0_1px_rgba(0,0,0,0.05)]">
        {/* Notch */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-6 bg-black rounded-b-2xl z-10"></div>
        
        {/* Screen */}
        <div className="relative bg-white rounded-t-[2.25rem] overflow-hidden pt-8">
          {children}
        </div>
      </div>
    </div>
  );
};
