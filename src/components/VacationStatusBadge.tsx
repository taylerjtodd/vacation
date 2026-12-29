import { VacationStatus } from '../types';
import { VACATION_STATUS_META } from '../utils/vacationStatus';

interface Props {
  status: VacationStatus;
  className?: string;
}

export default function VacationStatusBadge({ status, className = '' }: Props) {
  const meta = VACATION_STATUS_META[status];
  const Icon = meta.icon;

  return (
    <span
      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide border shrink-0 ${meta.badgeClass} ${className}`}
    >
      <Icon size={11} aria-hidden="true" />
      {meta.label}
    </span>
  );
}
