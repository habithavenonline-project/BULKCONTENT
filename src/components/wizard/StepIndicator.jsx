import React from 'react';
import { useLanguage } from '@/lib/LanguageContext';
import { Check } from 'lucide-react';

const steps = ['step1', 'step2', 'step3'];

export default function StepIndicator({ current }) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-2 md:gap-0 md:justify-between mb-8">
      {steps.map((step, i) => {
        const isActive = i === current;
        const isDone = i < current;
        return (
          <React.Fragment key={step}>
            <div className="flex items-center gap-2.5">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all
                ${isDone ? 'bg-primary text-primary-foreground' : isActive ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30' : 'bg-muted text-muted-foreground'}`}>
                {isDone ? <Check className="w-4 h-4" /> : i + 1}
              </div>
              <span className={`hidden md:block text-sm font-medium transition-colors ${isActive ? 'text-foreground' : 'text-muted-foreground'}`}>
                {t(step)}
              </span>
            </div>
            {i < steps.length - 1 && (
              <div className={`hidden md:block flex-1 h-px mx-4 transition-colors ${isDone ? 'bg-primary' : 'bg-border'}`} />
            )}
          </React.Fragment>
        );
      })}
    </div>
  );
}