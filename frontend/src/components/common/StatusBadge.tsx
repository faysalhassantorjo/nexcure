import React from 'react';
import { MilestoneStatus, ProjectStatus } from '@/src/types/research';

type StatusValue =
  | ProjectStatus
  | MilestoneStatus
  | 'Active'
  | 'Visiting'
  | 'Sabbatical'
  | 'Pending'
  | 'Approved'
  | 'Revision Requested';

const STATUS_STYLE: Record<StatusValue, string> = {
  Ongoing: 'bg-[#E8F0EB] text-[#264D3A] border-[#CEDFD5]',
  Active: 'bg-[#E8F0EB] text-[#264D3A] border-[#CEDFD5]',
  'In Progress': 'bg-[#E8F0EB] text-[#264D3A] border-[#CEDFD5]',
  Approved: 'bg-[#E8F0EB] text-[#264D3A] border-[#CEDFD5]',
  Proposed: 'bg-[#F5EFE4] text-[#78541F] border-[#E8D9BE]',
  Pending: 'bg-[#F5EFE4] text-[#78541F] border-[#E8D9BE]',
  Scheduled: 'bg-[#F5EFE4] text-[#78541F] border-[#E8D9BE]',
  Completed: 'bg-[#EBF0F2] text-[#3B505B] border-[#D3DFE4]',
  Visiting: 'bg-[#EBF0F2] text-[#3B505B] border-[#D3DFE4]',
  'On Hold': 'bg-[#F5EBEB] text-[#7A3333] border-[#E6CECE]',
  Deferred: 'bg-[#F5EBEB] text-[#7A3333] border-[#E6CECE]',
  Sabbatical: 'bg-[#F0F2EF] text-[#5B635E] border-[#DCE0DC]',
  'Revision Requested': 'bg-[#F5EBEB] text-[#7A3333] border-[#E6CECE]',
};

interface StatusBadgeProps {
  status: StatusValue;
  className?: string;
}

export function StatusBadge({ status, className = '' }: StatusBadgeProps) {
  const style = STATUS_STYLE[status] ?? 'bg-[#F0F2EF] text-[#5B635E] border-[#E3E7E3]';
  return (
    <span
      className={`inline-flex items-center px-2 py-0.5 text-[11px] font-medium tracking-[0.01em] rounded-[5px] border whitespace-nowrap shrink-0 ${style} ${className}`}
    >
      {status}
    </span>
  );
}
