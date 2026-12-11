import { Activity, Pill, ShieldCheck } from 'lucide-react';
import type { AppLanguage, FamilyMember, MedicationRecord, ScheduledDoseSlot, VitalRecord, VitalType } from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { MemberAvatar } from './MemberAvatar';

const metrics: VitalType[] = ['blood_pressure', 'heart_rate', 'blood_glucose', 'temperature', 'weight'];

function minutes(label: string) {
  const match = label.match(/(\d{1,2}):(\d{2})\s*(AM|PM)?/i);
  if (!match) return 0;
  const hour = Number(match[1]);
  return (match[3] ? hour % 12 + (match[3].toUpperCase() === 'PM' ? 12 : 0) : hour) * 60 + Number(match[2]);
}

export function FamilyHealthBoard({ members, slots, history, readings, ownId, date, language }: {
  members: FamilyMember[]; slots: ScheduledDoseSlot[]; history: MedicationRecord[];
  readings: VitalRecord[]; ownId: string; date: string; language: AppLanguage;
}) {
  const tr = language === 'tr';
  const strings = getStrings(language);
  const locale = tr ? 'tr-TR' : language === 'en' ? 'en-US' : language;
  const day = (iso: string) => new Date(iso + 'T12:00:00').toLocaleDateString(locale, { day: 'numeric', month: 'short' });
  const statusLabel = { taken: strings.taken, pending: (tr ? "Bekliyor" : "Pending"), skipped: strings.skipped, snoozed: strings.snoozed };
  const statusClass = { taken: 'bg-[#D9F0E4] text-[#19523B]', pending: 'bg-[#FFF1DC] text-[#774410]', skipped: 'bg-[#F2E8EB] text-[#724353]', snoozed: 'bg-[#EEEAFB] text-[#5A4383]' };
  return (
    <div className="space-y-5 pb-6">
      <header className="rounded-[28px] border border-[#D95765]/20 bg-[#FFF1E8] p-5 dark:bg-[#34282C] sm:p-7">
        <p className="flex items-center gap-2 text-sm font-semibold text-[#853543] dark:text-[#FFB3AC]"><ShieldCheck className="h-4 w-4" aria-hidden="true" />{tr ? 'Sadece görüntüleme' : 'Read only'}</p>
        <h1 className="mt-2 font-display text-3xl font-semibold">{tr ? 'Aile sağlığı' : 'Family health'}</h1>
        <p className="mt-1 text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? 'Bugünkü ilaç durumu ve her üyenin son paylaşılan ölçümleri.' : 'Today’s medication status and each person’s latest shared measurements.'} <time dateTime={date}>{day(date)}</time></p>
      </header>
      <div className="grid gap-4 md:grid-cols-2">
        {members.map(member => {
          const own = member.id === ownId;
          const permission = own || member.sharesVitals === true;
          const memberSlots = slots.filter(slot => slot.medication.memberId === member.id);
          const asNeeded = history.filter(record => record.memberId === member.id && record.date === date && record.scheduledTime === 'PRN' && record.status === 'taken');
          const takenCount = memberSlots.filter(slot => slot.status === 'taken').length;
          const ownReadings = permission ? readings.filter(record => record.memberId === member.id && record.date <= date).sort((a,b) => b.date.localeCompare(a.date) || minutes(b.timeLabel) - minutes(a.timeLabel)) : [];
          const latest = metrics.flatMap(type => { const v = ownReadings.find(record => record.type === type); return v ? [v] : []; });
          return (
            <article key={member.id} className="min-w-0 space-y-4 rounded-[26px] border border-[#302629]/8 bg-white p-4 dark:border-white/10 dark:bg-[#261E21] sm:p-5" aria-label={member.name}>
              <div className="flex items-center gap-3"><MemberAvatar member={member} size="sm" /><div className="min-w-0 flex-1"><h2 className="break-words font-display text-xl font-semibold">{member.name}</h2><p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{member.relationship}</p></div>{own && <span className="rounded-full bg-[#FFF1E8] px-3 py-1 text-xs font-semibold text-[#853543]">{tr ? 'Sen' : 'You'}</span>}</div>
              <section aria-label={tr ? member.name + ' ilaç durumu' : member.name + ' medication status'}>
                <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="flex items-center gap-2 text-sm font-semibold"><Pill className="h-4 w-4 text-[#B83D4C]" aria-hidden="true" />{tr ? 'Bugünkü ilaçlar' : 'Today’s medications'}</h3>
                  {!!memberSlots.length && <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? `${takenCount}/${memberSlots.length} doz alındı` : `${takenCount}/${memberSlots.length} doses taken`}</p>}
                </div>
                {!memberSlots.length && !asNeeded.length && <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? 'Bugün için ilaç kaydı yok.' : 'No medication entries today.'}</p>}
                <ul className="space-y-1.5">
                  {memberSlots.map(slot => {
                    const detail = slot.status === 'taken' ? slot.record?.recordedAtLabel : slot.status === 'snoozed' ? slot.record?.snoozedUntil : undefined;
                    return <li key={slot.slotKey} className="flex items-start justify-between gap-3 rounded-xl bg-[#FFF7F2] px-3 py-2 dark:bg-[#34282C]"><div className="min-w-0"><p className="break-words text-sm font-semibold">{slot.medication.name}</p><p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{slot.scheduledTimeLabel}{detail ? ` · ${tr ? (slot.status === 'taken' ? 'Alış' : 'Yeni saat') : (slot.status === 'taken' ? 'Taken' : 'New time')} ${detail}` : ''}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${statusClass[slot.status]}`}>{statusLabel[slot.status]}</span></li>;
                  })}
                  {asNeeded.map(record => <li key={record.id} className="flex items-start justify-between gap-3 rounded-xl bg-[#FFF7F2] px-3 py-2 dark:bg-[#34282C]"><div><p className="text-sm font-semibold">{record.medicationName}</p><p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? 'Gerektiğinde' : 'As needed'} · {record.recordedAtLabel}</p></div><span className={`shrink-0 rounded-full px-2 py-1 text-xs font-semibold ${statusClass.taken}`}>{statusLabel.taken}</span></li>)}
                </ul>
              </section>
              <section aria-label={tr ? member.name + ' ölçümleri' : member.name + ' measurements'} className="border-t border-[#302629]/8 pt-3 dark:border-white/10">
                <h3 className="mb-2 flex items-center gap-2 text-sm font-semibold"><Activity className="h-4 w-4 text-[#B83D4C]" aria-hidden="true" />{tr ? 'Son ölçümler' : 'Latest measurements'}</h3>
                {!permission ? <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? 'Bu üye ölçümlerini paylaşmıyor.' : 'This person has not shared their measurements.'}</p> : !latest.length ? <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5]">{tr ? 'Henüz ölçüm yok.' : 'No measurements yet.'}</p> : (
                  <dl className="grid grid-cols-2 gap-2">{latest.map(record => <div key={record.type} className="min-w-0 rounded-xl bg-[#FFF7F2] p-2 dark:bg-[#34282C]"><dt className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{strings.vitals[record.type]}</dt><dd className="break-words text-sm font-semibold tabular-nums">{record.value}{record.secondaryValue !== undefined ? `/${record.secondaryValue}` : ''} <span className="font-normal">{record.unit}</span></dd><time dateTime={record.date} className="text-xs text-[#6A5B60] dark:text-[#D2C0C5]">{day(record.date)} · {record.timeLabel}</time></div>)}</dl>
                )}
              </section>
            </article>
          );
        })}
      </div>
    </div>
  );
}
