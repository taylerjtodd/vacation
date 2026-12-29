import { Vacation } from '../types';
import { CalendarDays, Info } from 'lucide-react';
import { VACATION_STATUS_META, getVacationStatus } from '../utils/vacationStatus';
import VacationStatusBadge from './VacationStatusBadge';

interface Props {
  vacation: Vacation;
}

export default function OverviewTab({ vacation }: Props) {
  const formatDate = (dateStr: string) => {
    const options: Intl.DateTimeFormatOptions = { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' };
    return new Date(`${dateStr}T12:00:00`).toLocaleDateString('en-US', options);
  };

  const status = getVacationStatus(vacation);
  const statusMeta = VACATION_STATUS_META[status];
  const StatusIcon = statusMeta.icon;

  return (
    <div className="bg-white dark:bg-slate-800 rounded-2xl p-6 md:p-8 shadow-md border border-slate-200 dark:border-slate-700">      
      <div className="flex flex-col gap-6">
        <div className="flex items-start gap-4">
          <div className="p-3 bg-slate-100 dark:bg-slate-700/60 rounded-xl text-slate-600 dark:text-slate-300 shrink-0">
            <StatusIcon size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-1.5">Trip Status</h3>
            <div className="flex items-center gap-2 flex-wrap">
              <VacationStatusBadge status={status} />
              <span className="text-sm text-slate-600 dark:text-slate-400">{statusMeta.description}</span>
            </div>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-blue-50 dark:bg-blue-900/30 rounded-xl text-blue-500 shrink-0">
            <CalendarDays size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-1">Trip Start Date</h3>
            <p className="text-slate-600 dark:text-slate-400">{formatDate(vacation.startDate)}</p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <div className="p-3 bg-violet-50 dark:bg-violet-900/30 rounded-xl text-violet-500 shrink-0">
            <Info size={24} />
          </div>
          <div>
            <h3 className="font-semibold text-slate-900 dark:text-slate-50 mb-1">Description</h3>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{vacation.description}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
