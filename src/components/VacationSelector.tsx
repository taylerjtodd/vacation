import { Archive } from 'lucide-react';
import { Vacation } from '../types';
import {
  STATUS_ORDER,
  VACATION_STATUS_META,
  getVacationStatus,
  getVacationYear,
  isArchivedVacation,
} from '../utils/vacationStatus';
import VacationStatusBadge from './VacationStatusBadge';

interface Props {
  vacations: Vacation[];
  vacation: Vacation | null;
  onSelectVacation: (id: string) => void;
  showArchived: boolean;
  onToggleShowArchived: () => void;
  onAfterSelect?: () => void;
  showDescription?: boolean;
}

export default function VacationSelector({
  vacations,
  vacation,
  onSelectVacation,
  showArchived,
  onToggleShowArchived,
  onAfterSelect,
  showDescription = false,
}: Props) {
  const archivedCount = vacations.filter(isArchivedVacation).length;
  const activeOrPlanningCount = vacations.length - archivedCount;
  const effectiveShowArchived = showArchived || activeOrPlanningCount === 0;

  const visibleVacations = effectiveShowArchived
    ? vacations
    : vacations.filter((v) => !isArchivedVacation(v));

  const grouped = STATUS_ORDER.map((status) => ({
    status,
    label: VACATION_STATUS_META[status].groupLabel,
    items: visibleVacations.filter((v) => getVacationStatus(v) === status),
  })).filter((group) => group.items.length > 0);

  const currentStatus = vacation ? getVacationStatus(vacation) : null;

  return (
    <div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-blue-700 dark:text-blue-300">
          Trip Navigator
        </span>
        {currentStatus && <VacationStatusBadge status={currentStatus} />}
      </div>

      {visibleVacations.length > 1 ? (
        <select
          aria-label="Select vacation"
          value={vacation?.id || ''}
          onChange={(e) => {
            onSelectVacation(e.target.value);
            onAfterSelect?.();
          }}
          className="w-full mt-2 px-2.5 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-sm font-bold text-slate-900 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 cursor-pointer transition-colors"
        >
          {grouped.map((group) => (
            <optgroup
              key={group.status}
              label={group.label}
              className="bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 font-semibold"
            >
              {group.items.map((v) => {
                const year = group.status === 'archived' ? getVacationYear(v.startDate) : null;
                return (
                  <option
                    key={v.id}
                    value={v.id}
                    className="bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-50"
                  >
                    {year ? `${v.title} (${year})` : v.title}
                  </option>
                );
              })}
            </optgroup>
          ))}
        </select>
      ) : (
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 line-clamp-2 mt-1.5 leading-snug">
          {vacation?.title || 'Vacation'}
        </h2>
      )}

      {showDescription && vacation?.description && (
        <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1.5 line-clamp-2 leading-relaxed">
          {vacation.description}
        </p>
      )}

      {archivedCount > 0 && activeOrPlanningCount > 0 && (
        <button
          type="button"
          onClick={onToggleShowArchived}
          aria-pressed={effectiveShowArchived}
          className={`mt-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-medium transition-colors cursor-pointer border ${
            effectiveShowArchived
              ? 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-white border-slate-300 dark:border-slate-500 hover:bg-slate-300/80 dark:hover:bg-slate-600'
              : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-900 dark:hover:text-white'
          }`}
        >
          <Archive size={11} aria-hidden="true" />
          <span>
            {effectiveShowArchived
              ? `Hide archived (${archivedCount})`
              : `Show archived (${archivedCount})`}
          </span>
        </button>
      )}
    </div>
  );
}
