import React from 'react';
import { FileSearch } from 'lucide-react';
import { Button } from './Button';

interface EmptyStateProps {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon,
}: EmptyStateProps) {
  return (
    <div className="bg-white border border-[#E3E7E3] rounded-[12px] py-12 px-6 text-center max-w-xl mx-auto">
      <div className="w-10 h-10 rounded-[8px] bg-[#F0F2EF] border border-[#E3E7E3] flex items-center justify-center mx-auto mb-4 text-[#69736D]">
        {icon ?? <FileSearch className="w-5 h-5" strokeWidth={1.5} />}
      </div>
      <h3 className="text-base font-medium text-[#28312D]">{title}</h3>
      <p className="text-sm text-[#69736D] mt-1.5 max-w-md mx-auto leading-relaxed">
        {description}
      </p>
      {actionLabel && onAction && (
        <div className="mt-5">
          <Button variant="secondary" size="sm" onClick={onAction}>
            {actionLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
