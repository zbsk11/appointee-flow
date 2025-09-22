import React from 'react';

interface Step {
  id: number;
  title: string;
  subtitle: string;
}

interface BookingProgressProps {
  steps: Step[];
  currentStep: number;
}

export const BookingProgress = ({ steps, currentStep }: BookingProgressProps) => {
  return (
    <div className="flex items-center space-x-1 overflow-x-auto pb-2">
      {steps.map((step, index) => (
        <React.Fragment key={step.id}>
          <div className="flex items-center">
            <div
              className={`flex flex-col items-center min-w-0 ${
                index < currentStep - 1 
                  ? 'text-primary' 
                  : index === currentStep - 1 
                    ? 'text-foreground' 
                    : 'text-muted-foreground'
              }`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-all duration-300 ${
                  index < currentStep - 1
                    ? 'bg-primary text-primary-foreground'
                    : index === currentStep - 1
                      ? 'bg-primary/20 text-primary border-2 border-primary'
                      : 'bg-muted text-muted-foreground'
                }`}
              >
                {step.id}
              </div>
              <div className="text-center mt-2">
                <div className="text-xs font-medium whitespace-nowrap">{step.title}</div>
                <div className="text-xs text-muted-foreground whitespace-nowrap hidden sm:block">{step.subtitle}</div>
              </div>
            </div>
          </div>
          
          {index < steps.length - 1 && (
            <div className="flex-1 min-w-4 mx-2">
              <div
                className={`h-0.5 transition-all duration-500 ${
                  index < currentStep - 1 ? 'bg-primary' : 'bg-muted'
                }`}
                style={{
                  background: index < currentStep - 1 
                    ? 'hsl(var(--primary))' 
                    : 'hsl(var(--muted))'
                }}
              />
            </div>
          )}
        </React.Fragment>
      ))}
    </div>
  );
};