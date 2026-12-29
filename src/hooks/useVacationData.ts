import { useState, useEffect } from 'react';
import { parse, addMinutes, format, isBefore } from 'date-fns';
import { Vacation, VacationEvent, PackingItem, PackingData } from '../types';
import { getVacationStatus, isArchivedVacation } from '../utils/vacationStatus';

function pickDefaultVacation(vacations: Vacation[]): Vacation | null {
  if (vacations.length === 0) return null;
  return (
    vacations.find((v) => getVacationStatus(v) === 'active') ??
    vacations.find((v) => getVacationStatus(v) === 'planning') ??
    vacations[0]
  );
}

const BASE_DATE = new Date(2000, 0, 1); // Arbitrary fixed date for time-only parsing

function parseTime(time: string): Date {
  return parse(time, 'HH:mm', BASE_DATE);
}

function addHoursToTime(time: string, hours: number): string {
  if (!time) return "00:00";
  return format(addMinutes(parseTime(time), Math.round(hours * 60)), 'HH:mm');
}

export function formatDisplayTime(time: string | undefined): string {
  if (!time) return '';
  return format(parseTime(time), 'h:mm a');
}

export function useVacationData(setActiveTab: (tab: string) => void) {
  const [vacations, setVacations] = useState<Vacation[]>([]);
  const [currentVacation, setCurrentVacation] = useState<Vacation | null>(null);
  const [showArchived, setShowArchived] = useState(false);
  const [events, setEvents] = useState<VacationEvent[]>([]);
  const [diningOptions, setDiningOptions] = useState<VacationEvent[]>([]);
  const [alternateEvents, setAlternateEvents] = useState<VacationEvent[]>([]);
  const [packingList, setPackingList] = useState<PackingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch('vacations.json')
      .then(res => {
        if (!res.ok) throw new Error('Failed to load vacations');
        return res.json();
      })
      .then((data: Vacation[]) => {
        setVacations(data);
        if (data.length > 0) {
          const savedId = localStorage.getItem('selectedVacationId');
          const initial = data.find(v => v.id === savedId) ?? pickDefaultVacation(data);
          setCurrentVacation(initial);
          setShowArchived(isArchivedVacation(initial));
        } else {
          setLoading(false);
          setError('No vacations found.');
        }
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load vacations.');
        setLoading(false);
      });
  }, []);

  const selectVacation = (id: string) => {
    const found = vacations.find(v => v.id === id);
    if (!found || found.id === currentVacation?.id) return;
    localStorage.setItem('selectedVacationId', found.id);
    setError(null);
    setCurrentVacation(found);
    if (isArchivedVacation(found)) {
      setShowArchived(true);
    }
  };

  const toggleShowArchived = () => {
    if (showArchived) {
      if (isArchivedVacation(currentVacation)) {
        const fallback = pickDefaultVacation(vacations);
        if (!fallback || isArchivedVacation(fallback)) return;
        localStorage.setItem('selectedVacationId', fallback.id);
        setError(null);
        setCurrentVacation(fallback);
      }
      setShowArchived(false);
    } else {
      setShowArchived(true);
    }
  };

  const viewFuturePlans = () => {
    const fallback = pickDefaultVacation(vacations);
    if (!fallback || isArchivedVacation(fallback)) return;
    localStorage.setItem('selectedVacationId', fallback.id);
    setError(null);
    setCurrentVacation(fallback);
    setShowArchived(false);
  };

  const hasFutureVacations = vacations.some((v) => !isArchivedVacation(v));

  useEffect(() => {
    if (!currentVacation) return;
    setLoading(true);

    Promise.all([
      fetch(`${currentVacation.folderName}/events.json`).then(res => {
        if (!res.ok) throw new Error('Failed to load events');
        return res.json();
      }),
      fetch(`${currentVacation.folderName}/packing.json`).then(res => {
        if (!res.ok) throw new Error('Failed to load packing list');
        return res.json();
      }),
      fetch(`${currentVacation.folderName}/lodging.json`).then(res => {
        if (!res.ok) throw new Error('Failed to load lodging list');
        return res.json();
      }),
      fetch(`${currentVacation.folderName}/dining.json`).then(res => {
        if (!res.ok) throw new Error('Failed to load dining list');
        return res.json();
      })
    ])
      .then(([eventsData, packingData, lodgingData, diningData]) => {
        const mappedEvents = eventsData
          .filter((e: VacationEvent) => !e.skip)
          .map((e: VacationEvent) => {
            const date = new Date(`${currentVacation.startDate}T12:00:00`);
            date.setDate(date.getDate() + (e.dayNumber - 1));
            return {
              ...e,
              date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            };
          });

        const skippedEvents = eventsData
          .filter((e: VacationEvent) => e.skip)
          .map((e: VacationEvent) => {
            const date = new Date(`${currentVacation.startDate}T12:00:00`);
            date.setDate(date.getDate() + (e.dayNumber - 1));
            return {
              ...e,
              date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            };
          });

        const sortedSkipped = skippedEvents.sort((a: VacationEvent, b: VacationEvent) => {
          if (a.dayNumber !== b.dayNumber) {
            return a.dayNumber - b.dayNumber;
          }
          if (a.startTime && b.startTime) {
            return a.startTime.localeCompare(b.startTime);
          }
          return 0;
        });

        const mappedLodging: VacationEvent[] = [];
        lodgingData.forEach((l: any) => {
          const numNights = l.nights || 1;
          for (let i = 0; i < numNights; i++) {
            const dayNumber = l.dayNumber + i;
            const date = new Date(`${currentVacation.startDate}T12:00:00`);
            date.setDate(date.getDate() + (dayNumber - 1));
            
            mappedLodging.push({
              ...l,
              id: numNights > 1 ? `${l.id}-night-${i + 1}` : l.id,
              hotelId: l.id,
              nightNumber: i + 1,
              dayNumber,
              type: 'hotel',
              date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
            });
          }
        });

        const combinedEvents = [...mappedEvents, ...mappedLodging];

        const sorted = combinedEvents.sort((a: VacationEvent, b: VacationEvent) => {
          return a.dayNumber - b.dayNumber;
        });

        let currentTime = "08:00";
        let currentDay = 0;

        const computedEvents = sorted.map((event: VacationEvent) => {
          if (event.dayNumber !== currentDay) {
            currentDay = event.dayNumber;
            currentTime = "08:00"; 
          }

          let startTime = event.startTime;
          if (startTime) {
            currentTime = startTime;
          } else {
            startTime = currentTime;
          }

          let endTime = event.endTime;
          if (event.duration) {
            endTime = addHoursToTime(startTime, event.duration);
            currentTime = endTime;
          } else if (endTime) {
            currentTime = endTime;
          }

          let timeWarning = "";
          if (event.earliestStart) {
            if (isBefore(parseTime(startTime), parseTime(event.earliestStart))) {
              timeWarning = `Must be after ${formatDisplayTime(event.earliestStart)}`;
            }
          }
          if (event.latestStart && !timeWarning) {
            if (isBefore(parseTime(event.latestStart), parseTime(startTime))) {
              timeWarning = `Must be before ${formatDisplayTime(event.latestStart)}`;
            }
          }

          return {
            ...event,
            startTime,
            endTime,
            timeWarning: timeWarning || undefined
          };
        });
        setEvents(computedEvents);

        let flattenedPackingList: PackingItem[] = [];
        if (Array.isArray(packingData)) {
          flattenedPackingList = packingData;
        } else {
          const { each = [], family = [], lists = [] } = packingData as PackingData;

          family.forEach(item => {
            flattenedPackingList.push({
              id: `family-${item}`,
              owner: 'Family',
              text: item
            });
          });

          lists.forEach(list => {
            each.forEach(item => {
              flattenedPackingList.push({
                id: `${list.person}-each-${item}`,
                owner: list.person,
                text: item
              });
            });
            list.items.forEach(item => {
              flattenedPackingList.push({
                id: `${list.person}-list-${item}`,
                owner: list.person,
                text: item
              });
            });
          });
        }
        setPackingList(flattenedPackingList);

        const mappedDining = diningData.map((d: VacationEvent) => {
          const date = new Date(`${currentVacation.startDate}T12:00:00`);
          date.setDate(date.getDate() + (d.dayNumber - 1));
          return {
            ...d,
            date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
          };
        });
        setDiningOptions(mappedDining);
        setAlternateEvents(sortedSkipped);

        if (sorted.length > 0) {
          const firstEventDateStr = sorted[0].date;
          const today = new Date();
          const todayStr = format(today, 'yyyy-MM-dd');
          const twoDaysFromNow = format(new Date(today.getFullYear(), today.getMonth(), today.getDate() + 2), 'yyyy-MM-dd');
          if (firstEventDateStr && todayStr <= twoDaysFromNow && firstEventDateStr <= twoDaysFromNow && firstEventDateStr > todayStr) {
            setActiveTab('packing');
          } else {
            setActiveTab('itinerary');
          }
        } else {
          setActiveTab('packing');
        }

        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setError('Failed to load vacation data. Please try again later.');
        setLoading(false);
      });
  }, [currentVacation, setActiveTab]);

  return {
    vacations,
    currentVacation,
    selectVacation,
    showArchived,
    toggleShowArchived,
    hasFutureVacations,
    viewFuturePlans,
    events,
    diningOptions,
    packingList,
    alternateEvents,
    loading,
    error
  };
}
