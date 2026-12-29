import { useState } from 'react';
import { WifiOff, ChevronDown, Menu, Archive, ArrowRight } from 'lucide-react';
import OverviewTab from './OverviewTab';
import VacationStatusBadge from './VacationStatusBadge';
import { useNetworkStatus } from '../hooks/useNetworkStatus';
import { getVacationStatus } from '../utils/vacationStatus';
import { Vacation } from '../types';

interface Props {
  vacation: Vacation | null;
  onOpenMenu: () => void;
  hasFutureVacations?: boolean;
  onViewFuturePlans?: () => void;
}

export default function Header({
  vacation,
  onOpenMenu,
  hasFutureVacations = false,
  onViewFuturePlans,
}: Props) {
  const [isOverviewOpen, setIsOverviewOpen] = useState(false);
  const isOffline = useNetworkStatus();
  const status = vacation ? getVacationStatus(vacation) : null;
  const isArchived = status === 'archived';

  return (
    <>
      <header className="mb-6">
        <div className="flex items-center justify-between gap-4">
          {/* Hamburger button only on mobile/tablet */}
          <button
            onClick={onOpenMenu}
            className="lg:hidden p-2 rounded-xl text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors cursor-pointer shrink-0 border border-slate-200/40 dark:border-slate-750/30 bg-white/50 dark:bg-slate-800/40"
            aria-label="Open navigation menu"
          >
            <Menu size={20} />
          </button>
          
          <div
            className="text-left cursor-pointer group select-none flex-1 min-w-0"
            onClick={() => setIsOverviewOpen(!isOverviewOpen)}
          >
            <h1
              className={`text-2xl md:text-3xl font-bold bg-gradient-to-br bg-clip-text text-transparent flex items-center gap-1.5 truncate ${
                isArchived
                  ? 'from-slate-600 to-slate-400 dark:from-slate-200 dark:to-slate-400'
                  : 'from-blue-500 to-violet-500'
              }`}
            >
              {vacation?.title || 'Vacation Itinerary'}
              <ChevronDown
                className={`transition-transform duration-300 shrink-0 ${
                  isArchived ? 'text-slate-400' : 'text-blue-500'
                } ${isOverviewOpen ? 'rotate-180' : ''}`}
                size={20}
              />
            </h1>
            {status && (
              <div className="mt-1.5 flex items-center gap-2 flex-wrap">
                <VacationStatusBadge status={status} />
                {status === 'planning' && (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Potential trip
                  </span>
                )}
              </div>
            )}
          </div>

          {/* Visual balance spacer for mobile views */}
          <div className="w-10 lg:hidden shrink-0" />
        </div>

        {isArchived && (
          <div className="mt-3 bg-slate-100 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl px-4 py-2.5 flex items-center justify-between gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <Archive size={15} className="text-slate-500 dark:text-slate-400 shrink-0" aria-hidden="true" />
              <span>Past trip kept for reference.</span>
            </div>
            {hasFutureVacations && onViewFuturePlans && (
              <button
                type="button"
                onClick={onViewFuturePlans}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors cursor-pointer shrink-0"
              >
                <span>Back to future plans</span>
                <ArrowRight size={13} aria-hidden="true" />
              </button>
            )}
          </div>
        )}
        
        {isOffline && (
          <div className="mt-4 bg-amber-500 text-white px-4 py-2 rounded-full inline-flex items-center gap-2 text-sm font-medium shadow-sm animate-in fade-in duration-300">
            <WifiOff size={16} />
            <span>You are viewing this offline</span>
          </div>
        )}
      </header>

      {isOverviewOpen && vacation && (
        <div className="mb-8 animate-in slide-in-from-top-4 fade-in duration-300">
          <OverviewTab vacation={vacation} />
        </div>
      )}
    </>
  );
}
