import { useMemo, useState } from 'react';
import {
  AlarmClock,
  Bell,
  Check,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  MapPin,
  Pencil,
  Pill,
  Plus,
  RotateCcw,
  SkipForward,
  Stethoscope,
} from 'lucide-react';
import {
  Appointment,
  AppSettings,
  FamilyMember,
  FamilyReminder,
  Medication,
  MedicationRecord,
  ScheduledDoseSlot,
  SharedCareTask,
} from '../types/famivelle';
import { buildDailyDoseSlots, formatLocalWeekdayShort, parseLocalDateIso } from '../utils/medicationHelpers';
import { formatGregorianCalendarDate } from '../utils/localDate';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { MemberAvatar } from './MemberAvatar';

type CalendarFilter =
  | 'all'
  | 'appointments'
  | 'medications'
  | 'tasks'
  | 'reminders';

interface CalendarViewProps {
  todayIso: string;
  members: FamilyMember[];
  settings: AppSettings;
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  medications: Medication[];
  medicationHistory: MedicationRecord[];
  appointments: Appointment[];
  careTasks: SharedCareTask[];
  reminders: FamilyReminder[];
  onInspectAppointment: (apt: Appointment) => void;
  onInspectMedication: (med: Medication) => void;
  onMarkDoseTaken: (slot: ScheduledDoseSlot) => void;
  onMarkDoseSkipped: (slot: ScheduledDoseSlot) => void;
  onOpenSnoozeSlot: (slot: ScheduledDoseSlot) => void;
  onUndoRecord: (recordId: string) => void;
  onToggleCareTask: (taskId: string) => void;
  onToggleReminder: (reminderId: string) => void;
  onEditReminder: (reminder: FamilyReminder) => void;
  onOpenAddAppointment: (defaultDate?: string) => void;
  onOpenAddReminder: (defaultDate?: string) => void;
  onOpenAddCareTask: (defaultDate?: string) => void;
}

function toIsoDate(year: number, monthIndex: number, day: number) {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

function formatReadableDate(iso: string, locale: string) {
  return formatGregorianCalendarDate(parseLocalDateIso(iso), locale, {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
  });
}

export function CalendarView({
  todayIso,
  members,
  settings,
  selectedMemberId,
  onSelectMember,
  medications,
  medicationHistory,
  appointments,
  careTasks,
  reminders,
  onInspectAppointment,
  onInspectMedication,
  onMarkDoseTaken,
  onMarkDoseSkipped,
  onOpenSnoozeSlot,
  onUndoRecord,
  onToggleCareTask,
  onToggleReminder,
  onEditReminder,
  onOpenAddAppointment,
  onOpenAddReminder,
  onOpenAddCareTask,
}: CalendarViewProps) {
  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  // The initial Calendar tracks local Today, but an explicitly selected date remains pinned.
  const [manualDate, setManualDate] = useState<string | null>(null);
  const selectedDate = manualDate ?? todayIso;
  const selectedDay = parseLocalDateIso(selectedDate);
  const viewYear = selectedDay.getFullYear();
  const viewMonth = selectedDay.getMonth();
  const [eventFilter, setEventFilter] = useState<CalendarFilter>('all');

  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const scopedAppointments = useMemo(
    () =>
      selectedMemberId === 'all'
        ? appointments
        : appointments.filter((a) => a.memberId === selectedMemberId),
    [appointments, selectedMemberId]
  );

  const scopedMedications = useMemo(
    () =>
      selectedMemberId === 'all'
        ? medications
        : medications.filter((m) => m.memberId === selectedMemberId),
    [medications, selectedMemberId]
  );

  const scopedHistory = useMemo(
    () =>
      selectedMemberId === 'all'
        ? medicationHistory
        : medicationHistory.filter((r) => r.memberId === selectedMemberId),
    [medicationHistory, selectedMemberId]
  );

  const scopedTasks = useMemo(
    () =>
      selectedMemberId === 'all'
        ? careTasks
        : careTasks.filter(
            (t) =>
              t.forMemberId === selectedMemberId ||
              t.assignedToId === selectedMemberId
          ),
    [careTasks, selectedMemberId]
  );

  const scopedReminders = useMemo(
    () =>
      selectedMemberId === 'all'
        ? reminders
        : reminders.filter((r) => r.memberId === selectedMemberId),
    [reminders, selectedMemberId]
  );

  const monthLabel = useMemo(
    () =>
      formatGregorianCalendarDate(new Date(viewYear, viewMonth, 1), strings.locale, {
        month: 'long',
        year: 'numeric',
      }),
    [viewYear, viewMonth, strings.locale]
  );

  const weekdayLabels = useMemo(() =>
    Array.from({ length: 7 }, (_, i) => formatLocalWeekdayShort(strings.locale, i)), [strings.locale]);

  const calendarCells = useMemo(() => {
    const firstWeekday = new Date(viewYear, viewMonth, 1).getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const cells: { day: number | null; iso?: string }[] = [];
    for (let i = 0; i < firstWeekday; i++) {
      cells.push({ day: null });
    }
    for (let day = 1; day <= daysInMonth; day++) {
      cells.push({ day, iso: toIsoDate(viewYear, viewMonth, day) });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const appointmentsByDate = useMemo(() => {
    const map: Record<string, Appointment[]> = {};
    for (const apt of scopedAppointments) {
      map[apt.date] = map[apt.date] ? [...map[apt.date], apt] : [apt];
    }
    return map;
  }, [scopedAppointments]);

  const tasksByDate = useMemo(() => {
    const map: Record<string, SharedCareTask[]> = {};
    for (const task of scopedTasks) {
      map[task.dueDate] = map[task.dueDate]
        ? [...map[task.dueDate], task]
        : [task];
    }
    return map;
  }, [scopedTasks]);

  const remindersByDate = useMemo(() => {
    const map: Record<string, FamilyReminder[]> = {};
    for (const rem of scopedReminders) {
      map[rem.date] = map[rem.date] ? [...map[rem.date], rem] : [rem];
    }
    return map;
  }, [scopedReminders]);

  const refillsByDate = useMemo(() => {
    const map: Record<string, Medication[]> = {};
    for (const med of scopedMedications) {
      if (!med.refillDate) continue;
      map[med.refillDate] = map[med.refillDate]
        ? [...map[med.refillDate], med]
        : [med];
    }
    return map;
  }, [scopedMedications]);

  // Expand medication schedule dynamically for whichever calendar date is selected
  const selectedDayMedSlots = useMemo(
    () => buildDailyDoseSlots(scopedMedications, scopedHistory, selectedDate),
    [scopedMedications, scopedHistory, selectedDate]
  );

  const showAppointments =
    eventFilter === 'all' || eventFilter === 'appointments';
  const showMedications =
    eventFilter === 'all' || eventFilter === 'medications';
  const showTasks = eventFilter === 'all' || eventFilter === 'tasks';
  const showReminders = eventFilter === 'all' || eventFilter === 'reminders';

  const selectedAppointments = showAppointments
    ? appointmentsByDate[selectedDate] ?? []
    : [];
  const selectedTasks = showTasks ? tasksByDate[selectedDate] ?? [] : [];
  const selectedReminders = showReminders
    ? remindersByDate[selectedDate] ?? []
    : [];
  const selectedRefills = showMedications
    ? refillsByDate[selectedDate] ?? []
    : [];
  const visibleMedSlots = showMedications ? selectedDayMedSlots : [];

  const totalSelectedCount =
    selectedAppointments.length +
    selectedTasks.length +
    selectedReminders.length +
    selectedRefills.length +
    visibleMedSlots.length;

  const upcomingMonthEvents = useMemo(() => {
    const prefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return [...scopedAppointments]
      .filter((a) => a.date.startsWith(prefix))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [scopedAppointments, viewYear, viewMonth]);

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setManualDate(toIsoDate(next.getFullYear(), next.getMonth(), 1));
  };

  return (
    <div className="space-y-6 pb-8">
      <header className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          <p className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
            {ext.calendarHeaderSub}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-0.5">
            {strings.calendarHeading}
          </h1>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => onOpenAddReminder(selectedDate)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-3.5 py-2 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs sm:text-sm font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors whitespace-nowrap shrink-0"
          >
            <Bell className="w-4 h-4" />
            <span>{strings.addReminder}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenAddAppointment(selectedDate)}
            className="inline-flex items-center gap-1.5 min-h-[44px] px-4 py-2 rounded-2xl bg-[#D95765] text-white text-xs sm:text-sm font-semibold shadow-sm shadow-[#D95765]/25 hover:bg-[#C54856] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
          >
            <Plus className="w-4 h-4" />
            <span>{strings.bookVisit}</span>
          </button>
        </div>
      </header>

      {/* Member Filter Bar — Shown only when 2+ profiles exist */}
      {members.length > 1 && (
        <div
          role="group"
          aria-label={ext.familyMember}
          className="flex flex-wrap items-center gap-2 pb-1"
        >
          <button
            type="button"
            onClick={() => onSelectMember('all')}
            className={`min-h-[40px] px-4 py-2 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
              selectedMemberId === 'all'
                ? 'bg-[#D95765] text-white shadow-xs'
                : 'bg-white dark:bg-[#261E21] text-[#6A5B60] dark:text-[#D2C0C5] border border-[#302629]/8 dark:border-white/12 hover:text-[#302629] dark:hover:text-[#FFF6F1]'
            }`}
          >
            {strings.allFamily}
          </button>
          {members.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() =>
                onSelectMember(selectedMemberId === m.id ? 'all' : m.id)
              }
              className={`inline-flex items-center gap-2 min-h-[40px] pl-1.5 pr-3.5 py-1.5 rounded-2xl text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedMemberId === m.id
                  ? 'bg-[#D95765] text-white shadow-xs'
                  : 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] border border-[#302629]/8 dark:border-white/12 hover:border-[#F28B83]'
              }`}
            >
              <MemberAvatar member={m} size="xs" />
              <span>{m.name}</span>
            </button>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Monthly Calendar Card */}
        <section
          aria-label="Monthly calendar"
          className="lg:col-span-7 rounded-[28px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 shadow-[0_4px_20px_rgba(48,38,41,0.03)] p-4 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3 mb-5">
            <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {monthLabel}
            </h2>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => {
                  setManualDate(null);
                }}
                className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors"
              >
                {strings.tabs.today}
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(-1)}
                aria-label="Previous month"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => shiftMonth(1)}
                aria-label="Next month"
                className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1 mb-2">
            {weekdayLabels.map((day, idx) => (
              <div
                key={`${day}-${idx}`}
                className="text-center text-xs font-semibold text-[#6A5B60] dark:text-[#D2C0C5] py-1"
              >
                {day}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {calendarCells.map((cell, idx) => {
              if (!cell.day || !cell.iso) {
                return <div key={`empty-${idx}`} className="min-h-[48px]" />;
              }

              const hasApt = (appointmentsByDate[cell.iso]?.length ?? 0) > 0;
              const hasTask = (tasksByDate[cell.iso]?.length ?? 0) > 0;
              const hasRem = (remindersByDate[cell.iso]?.length ?? 0) > 0;
              const hasRefill = (refillsByDate[cell.iso]?.length ?? 0) > 0;
              const isSelected = cell.iso === selectedDate;
              const isToday = cell.iso === todayIso;

              return (
                <button
                  key={cell.iso}
                  type="button"
                  onClick={() => setManualDate(cell.iso!)}
                  aria-pressed={isSelected}
                  aria-label={formatReadableDate(cell.iso, strings.locale)}
                  className={`relative min-h-[48px] rounded-2xl flex flex-col items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-[#D95765] ${
                    isSelected
                      ? 'bg-[#D95765] text-white shadow-sm shadow-[#D95765]/25'
                      : isToday
                        ? 'bg-[#FFF1E8] dark:bg-[#49252B] text-[#B83D4C] dark:text-[#FFB3AC] ring-1 ring-[#F28B83]'
                        : 'text-[#302629] dark:text-[#FFF6F1] hover:bg-[#FFF7F2] dark:hover:bg-[#34282C]'
                  }`}
                >
                  <span className="text-sm font-semibold tabular-nums leading-none">
                    {cell.day}
                  </span>
                  <span className="flex items-center gap-0.5 mt-1.5 h-1.5">
                    {hasApt && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white' : 'bg-[#D95765]'
                        }`}
                      />
                    )}
                    {(hasTask || hasRem) && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-[#FFD4B8]' : 'bg-[#F28B83]'
                        }`}
                      />
                    )}
                    {hasRefill && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isSelected ? 'bg-white/75' : 'bg-[#B83D4C]/60'
                        }`}
                      />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Legend & Filter Bar */}
          <div className="space-y-3 mt-5 pt-4 border-t border-[#302629]/7 dark:border-white/10">
            <div className="flex flex-wrap items-center gap-4 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#D95765]" />
                {ext.legendVisit}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#F28B83]" />
                {ext.legendTaskOrReminder}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-[#B83D4C]/60" />
                {ext.legendRefillDue}
              </span>
            </div>

            <div
              role="group"
              aria-label={strings.calendarHeading}
              className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C]"
            >
              {(
                [
                  { id: 'all', label: strings.calendarFilters.all },
                  { id: 'appointments', label: strings.calendarFilters.appointments },
                  { id: 'medications', label: strings.calendarFilters.medications },
                  { id: 'tasks', label: strings.calendarFilters.tasks },
                  { id: 'reminders', label: strings.calendarFilters.reminders },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setEventFilter(f.id)}
                  className={`flex-1 min-h-[34px] px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
                    eventFilter === f.id
                      ? 'bg-white dark:bg-[#261E21] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                      : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Right Column: Selected Day Full Agenda + Month Visits */}
        <div className="lg:col-span-5 space-y-5">
          <section
            aria-label={strings.calendarHeading}
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-5"
          >
            <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#302629]/7 dark:border-white/10">
              <div>
                <p className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
                  {selectedDate === todayIso ? strings.tabs.today : strings.tabs.calendar} ·{' '}
                  {totalSelectedCount}
                </p>
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1] mt-0.5">
                  {formatReadableDate(selectedDate, strings.locale)}
                </h2>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => onOpenAddCareTask(selectedDate)}
                  className="min-h-[36px] px-2.5 rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] text-xs font-semibold hover:bg-[#FFF1E8] dark:hover:bg-[#49252B] whitespace-nowrap"
                >
                  + {strings.calendarFilters.tasks}
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAddAppointment(selectedDate)}
                  className="min-h-[36px] px-2.5 rounded-xl bg-[#FFF1E8] dark:bg-[#49252B] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 whitespace-nowrap"
                >
                  + {strings.calendarFilters.appointments}
                </button>
              </div>
            </div>

            {totalSelectedCount === 0 ? (
              <div className="py-7 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {strings.noEventsOnDay}
                </p>
              </div>
            ) : (
              <div className="space-y-4 pt-3">
                {/* 1. Appointments */}
                {selectedAppointments.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.appointments} ({selectedAppointments.length})
                    </p>
                    <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                      {selectedAppointments.map((apt) => {
                        const owner = memberById[apt.memberId];
                        return (
                          <button
                            key={apt.id}
                            type="button"
                            onClick={() => onInspectAppointment(apt)}
                            className="w-full py-2.5 flex items-start gap-3 text-start hover:bg-[#FFF7F2]/70 dark:hover:bg-[#34282C]/60 -mx-2 px-2 rounded-2xl transition-colors"
                          >
                            <span className="w-9 h-9 rounded-2xl bg-[#FFE7E3] dark:bg-[#49252B] text-[#D95765] dark:text-[#F28B83] flex items-center justify-center shrink-0 mt-0.5">
                              <Stethoscope className="w-4 h-4" />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                                {owner?.name} · {apt.specialty}
                              </p>
                              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] mt-0.5">
                                {apt.title}
                              </p>
                              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1 flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1 tabular-nums">
                                  <Clock className="w-3.5 h-3.5 text-[#F28B83]" />
                                  {apt.time}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1">
                                  <MapPin className="w-3.5 h-3.5 text-[#F28B83]" />
                                  {apt.doctor}
                                </span>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 2. Reminders */}
                {selectedReminders.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#302629]/7 dark:border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.reminders} ({selectedReminders.length})
                    </p>
                    <div className="space-y-2">
                      {selectedReminders.map((rem) => {
                        const owner = memberById[rem.memberId];
                        return (
                          <div
                            key={rem.id}
                            className="flex items-start justify-between gap-2.5 py-1.5"
                          >
                            <button
                              type="button"
                              onClick={() => onToggleReminder(rem.id)}
                              className="flex items-start gap-2.5 text-left min-w-0 flex-1"
                            >
                              <span
                                className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                  rem.completed
                                    ? 'bg-[#D95765] border-[#D95765] text-white'
                                    : 'border-[#F28B83] bg-white dark:bg-[#261E21] text-transparent'
                                }`}
                              >
                                <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                              </span>
                              <div className="min-w-0">
                                <p
                                  className={`text-sm font-semibold ${
                                    rem.completed
                                      ? 'line-through text-[#6A5B60] dark:text-[#D2C0C5]'
                                      : 'text-[#302629] dark:text-[#FFF6F1]'
                                  }`}
                                >
                                  {rem.title}
                                </p>
                                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                                  {owner?.name} · {rem.time} ·{' '}
                                  {ext.reminderCategory[rem.category]}
                                </p>
                              </div>
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditReminder(rem)}
                              aria-label={`Edit ${rem.title}`}
                              className="min-w-[34px] min-h-[34px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 3. Shared Care Tasks Due */}
                {selectedTasks.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#302629]/7 dark:border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.careTasks} ({selectedTasks.length})
                    </p>
                    <div className="space-y-2">
                      {selectedTasks.map((task) => {
                        const forMember = memberById[task.forMemberId];
                        const assignee = memberById[task.assignedToId];
                        return (
                          <button
                            key={task.id}
                            type="button"
                            onClick={() => onToggleCareTask(task.id)}
                            className="w-full flex items-start gap-2.5 py-1.5 text-left"
                          >
                            <span
                              className={`w-5 h-5 mt-0.5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                                task.completed
                                  ? 'bg-[#D95765] border-[#D95765] text-white'
                                  : 'border-[#F28B83] bg-white dark:bg-[#261E21] text-transparent'
                              }`}
                            >
                              <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                            </span>
                            <div className="min-w-0 flex-1">
                              <p
                                className={`text-sm font-semibold ${
                                  task.completed
                                    ? 'line-through text-[#6A5B60] dark:text-[#D2C0C5]'
                                    : 'text-[#302629] dark:text-[#FFF6F1]'
                                }`}
                              >
                                {task.title}
                              </p>
                              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 inline-flex items-center gap-1 flex-wrap">
                                <ClipboardCheck className="w-3 h-3 text-[#F28B83]" />
                                <span>
                                  {ext.forMember(
                                    forMember?.name ?? strings.tabs.family
                                  )}{' '}
                                  · {ext.assignedTo(assignee?.name ?? '—')} ·{' '}
                                  {ext.taskCategory[task.category]}
                                </span>
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 4. Medication Schedule for Selected Day */}
                {visibleMedSlots.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#302629]/7 dark:border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.medicationSchedule} ({visibleMedSlots.length})
                    </p>
                    <div className="space-y-2.5">
                      {visibleMedSlots.map((slot) => {
                        const owner = memberById[slot.medication.memberId];
                        return (
                          <div
                            key={slot.slotKey}
                            className="p-3 rounded-2xl bg-[#FFF7F2] dark:bg-[#1B1517] border border-[#302629]/7 dark:border-white/10 flex flex-col gap-2"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  onInspectMedication(slot.medication)
                                }
                                className="text-left min-w-0 flex-1"
                              >
                                <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                                  {slot.medication.name}{' '}
                                  <span className="font-normal text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                                    {slot.medication.dosage}
                                  </span>
                                </p>
                                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                                  {owner?.name} · {slot.scheduledTimeLabel}
                                  {slot.status !== 'pending' && (
                                    <>
                                      {' '}
                                      ·{' '}
                                      <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                                        {ext.doseStatus[slot.status]}
                                      </span>
                                    </>
                                  )}
                                </p>
                              </button>

                              {slot.record ? (
                                <button
                                  type="button"
                                  onClick={() => onUndoRecord(slot.record!.id)}
                                  className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] shrink-0"
                                >
                                  <RotateCcw className="w-3 h-3" />
                                  <span>{strings.undo}</span>
                                </button>
                              ) : (
                                <div className="flex items-center gap-1 shrink-0">
                                  {selectedDate === todayIso && (
                                  <button
                                    type="button"
                                    onClick={() => onOpenSnoozeSlot(slot)}
                                    aria-label={`Snooze ${slot.medication.name}`}
                                    className="min-w-[34px] min-h-[34px] rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5]"
                                  >
                                    <AlarmClock className="w-3.5 h-3.5" />
                                  </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => onMarkDoseSkipped(slot)}
                                    aria-label={`Skip ${slot.medication.name}`}
                                    className="min-w-[34px] min-h-[34px] rounded-xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5]"
                                  >
                                    <SkipForward className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => onMarkDoseTaken(slot)}
                                    className="inline-flex items-center gap-1 min-h-[34px] px-2.5 rounded-xl bg-[#D95765] text-white text-xs font-semibold hover:bg-[#C54856]"
                                  >
                                    <Check className="w-3.5 h-3.5" />
                                    <span>{strings.take}</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* 5. Refills Due */}
                {selectedRefills.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-[#302629]/7 dark:border-white/10">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.refillsDue} ({selectedRefills.length})
                    </p>
                    {selectedRefills.map((med) => {
                      const owner = memberById[med.memberId];
                      return (
                        <button
                          key={med.id}
                          type="button"
                          onClick={() => onInspectMedication(med)}
                          className="w-full py-2 flex items-start gap-3 text-left hover:bg-[#FFF7F2]/70 dark:hover:bg-[#34282C]/60 -mx-2 px-2 rounded-2xl transition-colors"
                        >
                          <span className="w-9 h-9 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] flex items-center justify-center shrink-0">
                            <Pill className="w-4 h-4" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                              {med.name} ({med.dosage})
                            </p>
                            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                              {owner?.name} · {med.remainingUnits}{' '}
                              {med.unitLabel} {ext.leftShort}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Upcoming Visits in Current Month */}
          <section
            aria-label="Scheduled visits this month"
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-5"
          >
            <h3 className="font-display text-base font-semibold text-[#302629] dark:text-[#FFF6F1] mb-3">
              {strings.appointments} · {monthLabel}
            </h3>
            {upcomingMonthEvents.length === 0 ? (
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
                {strings.noVisitsYet}
              </p>
            ) : (
              <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                {upcomingMonthEvents.map((apt) => {
                  const owner = memberById[apt.memberId];
                  const dayNum = apt.date.split('-')[2];
                  return (
                    <button
                      key={apt.id}
                      type="button"
                      onClick={() => {
                        setManualDate(apt.date);
                        onInspectAppointment(apt);
                      }}
                      className="w-full py-3 flex items-center justify-between gap-3 text-left hover:bg-[#FFF7F2]/70 dark:hover:bg-[#34282C]/60 -mx-2 px-2 rounded-xl transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {owner && <MemberAvatar member={owner} size="sm" />}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                            {apt.title}
                          </p>
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                            {owner?.name} · {apt.time}
                          </p>
                        </div>
                      </div>
                      <span className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] tabular-nums shrink-0">
                        {monthLabel.slice(0, 3)} {Number(dayNum)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
