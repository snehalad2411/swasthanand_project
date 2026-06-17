import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`animate-pulse bg-slate-200 rounded-xl ${className}`} />
);

export const ProductCardSkeleton: React.FC = () => (
  <div className="bg-white border border-slate-100 rounded-[28px] overflow-hidden p-3 shadow-sm h-[400px] flex flex-col">
    <Skeleton className="w-full h-48 rounded-[20px]" />
    <div className="p-4 flex-1 flex flex-col gap-3">
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="mt-auto flex justify-between pt-4">
        <Skeleton className="h-8 w-1/3" />
        <Skeleton className="h-8 w-1/3" />
      </div>
    </div>
  </div>
);
