import { useMemo, useState } from 'react';
import {
  Activity,
  AlarmClock,
  Check,
  ClipboardList,
  Droplet,
  FileText,
  FolderOpen,
  HeartPulse,
  Info,
  Minus,
  Pencil,
  Pill,
  Plus,
  RefreshCw,
  RotateCcw,
  Scale,
  Search,
  ShieldAlert,
  SkipForward,
  Smartphone,
  Syringe,
  Thermometer,
} from 'lucide-react';
import {
  AllergyRecord,
  AppSettings,
  FamilyMember,
  HealthHistoryItem,
  MedicalDocCategory,
  MedicalDocument,
  Medication,
  MedicationRecord,
  RecordedDoseStatus,
  ScheduledDoseSlot,
  SymptomRecord,
  VaccinationRecord,
  VitalRecord,
  VitalType,
} from '../types/famivelle';
import { HEALTH_CARE_ILLUSTRATION } from '../data/sampleData';
import {
  estimateDaysRemaining,
  formatHistoryDateLabel,
  formatScheduleSummary,
  formatTime24To12,
  isLowStock,
} from '../utils/medicationHelpers';
import { getStrings } from '../utils/i18n';
import { getExtendedStrings } from '../utils/i18nExtended';
import { getConnectStrings } from '../utils/connectI18n';
import { MemberAvatar } from './MemberAvatar';
import {
  formatVitalValue,
  HealthTrendChart,
} from './HealthTrendChart';

import { HealthSubTabKey } from '../utils/storage';

interface HealthViewProps {
  members: FamilyMember[];
  settings: AppSettings;
  activeSubTab: HealthSubTabKey;
  onChangeSubTab: (tab: HealthSubTabKey) => void;
  selectedMemberId: string;
  onSelectMember: (id: string) => void;
  medications: Medication[];
  doseSlots: ScheduledDoseSlot[];
  medicationHistory: MedicationRecord[];
  vitalRecords: VitalRecord[];
  symptoms: SymptomRecord[];
  allergies: AllergyRecord[];
  vaccinations: VaccinationRecord[];
  healthHistory: HealthHistoryItem[];
  medicalDocuments: MedicalDocument[];
  onAdjustStock: (medId: string, delta: number) => void;
  onRefillMedication: (medId: string) => void;
  onUndoRecord: (recordId: string) => void;
  onInspectMedication: (med: Medication) => void;
  onEditMedication: (med: Medication) => void;
  onOpenAddMedication: () => void;
  onOpenAddVital: (defaultType?: VitalType) => void;
  onOpenEditVital: (record: VitalRecord) => void;
  onOpenAddSymptom: () => void;
  onOpenEditSymptom: (symptom: SymptomRecord) => void;
  onToggleSymptomStatus: (symptomId: string) => void;
  onOpenAddAllergy: () => void;
  onOpenEditAllergy: (allergy: AllergyRecord) => void;
  onOpenAddVaccination: () => void;
  onOpenEditVaccination: (vac: VaccinationRecord) => void;
  onOpenAddHealthHistory: () => void;
  onOpenEditHealthHistory: (item: HealthHistoryItem) => void;
  onOpenAddDocument: () => void;
  onOpenEditDocument: (doc: MedicalDocument) => void;
  onOpenHealthSync: () => void;
}

const VITAL_ORDER: VitalType[] = [
  'blood_pressure',
  'blood_glucose',
  'heart_rate',
  'weight',
  'temperature',
];

const VITAL_ICONS: Record<VitalType, typeof HeartPulse> = {
  blood_pressure: HeartPulse,
  blood_glucose: Droplet,
  heart_rate: Activity,
  weight: Scale,
  temperature: Thermometer,
};

const DOC_CATEGORIES: ('All' | MedicalDocCategory)[] = [
  'All',
  'Lab Summary',
  'Insurance',
  'Immunization',
  'Prescription',
  'Visit Summary',
];

export function HealthView({
  members,
  settings,
  activeSubTab,
  onChangeSubTab,
  selectedMemberId,
  onSelectMember,
  medications,
  doseSlots,
  medicationHistory,
  vitalRecords,
  symptoms,
  allergies,
  vaccinations,
  healthHistory,
  medicalDocuments,
  onAdjustStock,
  onRefillMedication,
  onUndoRecord,
  onInspectMedication,
  onEditMedication,
  onOpenAddMedication,
  onOpenAddVital,
  onOpenEditVital,
  onOpenAddSymptom,
  onOpenEditSymptom,
  onToggleSymptomStatus,
  onOpenAddAllergy,
  onOpenEditAllergy,
  onOpenAddVaccination,
  onOpenEditVaccination,
  onOpenAddHealthHistory,
  onOpenEditHealthHistory,
  onOpenAddDocument,
  onOpenEditDocument,
  onOpenHealthSync,
}: HealthViewProps) {
  const strings = getStrings(settings.language);
  const ext = getExtendedStrings(settings.language);
  const cStr = getConnectStrings(settings.language);
  const subTab = activeSubTab;
  const setSubTab = onChangeSubTab;
  const [selectedVitalType, setSelectedVitalType] =
    useState<VitalType>('blood_pressure');
  const [historyFilter, setHistoryFilter] = useState<
    'all' | RecordedDoseStatus
  >('all');
  const [docSearch, setDocSearch] = useState('');
  const [docCategory, setDocCategory] = useState<'All' | MedicalDocCategory>(
    'All'
  );
  const [bannerImgError, setBannerImgError] = useState(false);

  const memberById = useMemo(
    () => Object.fromEntries(members.map((m) => [m.id, m])),
    [members]
  );

  const byMember = <T extends { memberId: string }>(list: T[]) =>
    selectedMemberId === 'all'
      ? list
      : list.filter((item) => item.memberId === selectedMemberId);

  const scopedVitals = useMemo(
    () =>
      [...byMember(vitalRecords)].sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.timeLabel.localeCompare(a.timeLabel)
      ),
    [vitalRecords, selectedMemberId]
  );

  const activeVitalHistory = useMemo(
    () => scopedVitals.filter((v) => v.type === selectedVitalType),
    [scopedVitals, selectedVitalType]
  );

  const latestByVitalType = useMemo(() => {
    const map: Partial<Record<VitalType, VitalRecord>> = {};
    for (const vt of VITAL_ORDER) {
      map[vt] = scopedVitals.find((r) => r.type === vt);
    }
    return map;
  }, [scopedVitals]);

  const scopedSymptoms = useMemo(
    () =>
      [...byMember(symptoms)].sort((a, b) => b.date.localeCompare(a.date)),
    [symptoms, selectedMemberId]
  );

  const scopedAllergies = useMemo(
    () => byMember(allergies),
    [allergies, selectedMemberId]
  );

  const scopedVaccinations = useMemo(
    () =>
      [...byMember(vaccinations)].sort((a, b) =>
        b.dateAdministered.localeCompare(a.dateAdministered)
      ),
    [vaccinations, selectedMemberId]
  );

  const scopedHealthHistory = useMemo(
    () =>
      [...byMember(healthHistory)].sort((a, b) => b.date.localeCompare(a.date)),
    [healthHistory, selectedMemberId]
  );

  const scopedDocuments = useMemo(() => {
    const q = docSearch.trim().toLowerCase();
    return [...byMember(medicalDocuments)]
      .filter((doc) => {
        if (docCategory !== 'All' && doc.category !== docCategory) return false;
        if (!q) return true;
        return (
          doc.title.toLowerCase().includes(q) ||
          doc.folder.toLowerCase().includes(q) ||
          doc.provider.toLowerCase().includes(q) ||
          doc.fileName.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [medicalDocuments, selectedMemberId, docSearch, docCategory]);

  const filteredMeds = useMemo(() => {
    const list = byMember(medications);
    return [...list].sort(
      (a, b) =>
        a.remainingUnits / Math.max(1, a.totalUnits) -
        b.remainingUnits / Math.max(1, b.totalUnits)
    );
  }, [medications, selectedMemberId]);

  const filteredHistory = useMemo(
    () =>
      medicationHistory.filter((rec) => {
        if (selectedMemberId !== 'all' && rec.memberId !== selectedMemberId)
          return false;
        if (historyFilter !== 'all' && rec.status !== historyFilter)
          return false;
        return true;
      }),
    [medicationHistory, selectedMemberId, historyFilter]
  );

  const takenRatio =
    doseSlots.length > 0
      ? Math.round(
          (doseSlots.filter((s) => s.status === 'taken').length /
            doseSlots.length) *
            100
        )
      : 100;
  const lowSupplyCount = medications.filter((m) => isLowStock(m)).length;
  const totalRecordsCount =
    scopedVitals.length +
    scopedSymptoms.length +
    scopedAllergies.length +
    scopedVaccinations.length +
    scopedHealthHistory.length +
    scopedDocuments.length;

  return (
    <div className="space-y-6 pb-8">
      <header className="flex items-center justify-between gap-4 pt-2">
        <div>
          <p className="text-xs font-medium text-[#B83D4C] dark:text-[#FFB3AC]">
            {ext.healthHeaderSub}
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#302629] dark:text-[#FFF6F1] leading-tight mt-0.5">
            {strings.healthHeading}
          </h1>
        </div>
        <button
          type="button"
          onClick={onOpenHealthSync}
          className="inline-flex items-center gap-2 min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/25 text-[#B83D4C] dark:text-[#FFB3AC] text-xs sm:text-sm font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] active:scale-[0.98] transition-all whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D95765]"
        >
          <Smartphone className="w-4 h-4 shrink-0" />
          <span>
            {settings.healthSync.connected
              ? cStr.phoneHealthConnected
              : cStr.phoneHealthSyncBtn}
          </span>
          {settings.healthSync.connected && (
            <span
              aria-hidden="true"
              className="w-2 h-2 rounded-full bg-emerald-500 shrink-0"
            />
          )}
        </button>
      </header>

      {/* Editorial Wellness Summary Banner */}
      <section className="rounded-[28px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 shadow-[0_6px_28px_rgba(48,38,41,0.04)] overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 h-40 sm:h-48 lg:h-auto bg-[#FFF1E8] dark:bg-[#34282C] overflow-hidden">
            {!bannerImgError ? (
              <img
                src={HEALTH_CARE_ILLUSTRATION}
                alt={ext.healthBannerEyebrow}
                referrerPolicy="no-referrer"
                onError={() => setBannerImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-gradient-to-br from-[#FFD4B8] to-[#FFF7F2] dark:from-[#49252B] dark:to-[#261E21] flex items-center justify-center p-6">
                <Activity className="w-10 h-10 text-[#D95765]" />
              </div>
            )}
          </div>

          <div className="lg:col-span-7 p-5 sm:p-6 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                {ext.healthBannerEyebrow}
              </p>
              <h2 className="font-display text-xl sm:text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] mt-1">
                {ext.healthBannerTitle}
              </h2>
              <p className="text-sm text-[#6A5B60] dark:text-[#D2C0C5] mt-1.5 leading-relaxed">
                {ext.healthBannerDesc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#302629]/8 dark:border-white/10">
              <div>
                <p className="font-display text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                  {totalRecordsCount}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {ext.savedRecords}
                </p>
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                  {takenRatio}%
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {ext.todaysDoses}
                </p>
              </div>
              <div>
                <p
                  className={`font-display text-2xl font-semibold tabular-nums ${
                    lowSupplyCount > 0
                      ? 'text-[#B83D4C] dark:text-[#FFB3AC]'
                      : 'text-[#302629] dark:text-[#FFF6F1]'
                  }`}
                >
                  {lowSupplyCount}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {ext.lowStock}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Member Filter Tabs — Shown only when 2+ profiles exist */}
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
              onClick={() => onSelectMember(m.id)}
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

      {/* 4-Section Health Sub-Navigation */}
      <div
        role="tablist"
        aria-label="Health record categories"
        className="grid grid-cols-4 gap-1.5 p-1.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#261E21] border border-[#302629]/6 dark:border-white/10"
      >
        {(
          [
            { id: 'vitals', label: strings.healthSubTabs.vitals },
            { id: 'records', label: strings.healthSubTabs.records },
            { id: 'documents', label: strings.healthSubTabs.documents },
            { id: 'medications', label: strings.healthSubTabs.medications },
          ] as const
        ).map((tab) => {
          const active = subTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setSubTab(tab.id)}
              className={`min-h-[42px] px-2 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                  : 'text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* SUBTAB 1: VITALS & CHARTS (BP, Glucose, Heart Rate, Weight, Temperature) */}
      {subTab === 'vitals' && (
        <div className="space-y-6">
          {/* 5 Vital Metric Selector Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {VITAL_ORDER.map((vt) => {
              const Icon = VITAL_ICONS[vt];
              const latest = latestByVitalType[vt];
              const active = selectedVitalType === vt;
              const owner = latest ? memberById[latest.memberId] : undefined;

              return (
                <button
                  key={vt}
                  type="button"
                  onClick={() => setSelectedVitalType(vt)}
                  aria-pressed={active}
                  className={`p-4 rounded-[22px] border text-left transition-all flex flex-col justify-between gap-2.5 min-h-[118px] ${
                    active
                      ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765] shadow-xs'
                      : 'bg-white dark:bg-[#261E21] border-[#302629]/8 dark:border-white/12 hover:border-[#F28B83]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        active
                          ? 'bg-[#D95765] text-white'
                          : 'bg-[#FFF7F2] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    {owner && (
                      <span className="text-[11px] font-medium text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                        {owner.name}
                      </span>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                      {strings.vitals[vt]}
                    </p>
                    {latest ? (
                      <p className="font-display text-xl font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums leading-tight mt-0.5">
                        {formatVitalValue(latest)}{' '}
                        <span className="text-[11px] font-sans font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                          {latest.unit}
                        </span>
                      </p>
                    ) : (
                      <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
                        —
                      </p>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Trend Chart + History Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <section
              aria-label={strings.vitals[selectedVitalType]}
              className="lg:col-span-6 rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-5 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                    {strings.vitals[selectedVitalType]}
                  </h2>
                  <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                    {activeVitalHistory.length}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onOpenAddVital(selectedVitalType)}
                  className="inline-flex items-center gap-1 min-h-[38px] px-3 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] whitespace-nowrap"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{ext.addVital(strings.vitals[selectedVitalType])}</span>
                </button>
              </div>

              <HealthTrendChart
                vitalType={selectedVitalType}
                records={scopedVitals}
                members={members}
                language={settings.language}
              />
            </section>

            {/* Vital Reading History List */}
            <section
              aria-label={ext.vitalHistoryTitle(strings.vitals[selectedVitalType])}
              className="lg:col-span-6 rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 overflow-hidden"
            >
              <div className="px-5 py-4 border-b border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-2">
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {ext.vitalHistoryTitle(strings.vitals[selectedVitalType])}
                </h2>
                <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                  {ext.newestFirst}
                </span>
              </div>

              {activeVitalHistory.length === 0 ? (
                <div className="p-6 text-center">
                  <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                    {ext.noVitalLogsYet(strings.vitals[selectedVitalType])}
                  </p>
                  <button
                    type="button"
                    onClick={() => onOpenAddVital(selectedVitalType)}
                    className="mt-2 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                  >
                    + {ext.logFirstReading}
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                  {activeVitalHistory.map((rec) => {
                    const owner = memberById[rec.memberId];
                    return (
                      <div
                        key={rec.id}
                        className="px-5 py-3.5 flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {owner && <MemberAvatar member={owner} size="sm" />}
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-2">
                              <p className="text-[15px] font-semibold text-[#302629] dark:text-[#FFF6F1] tabular-nums">
                                {formatVitalValue(rec)}{' '}
                                <span className="text-xs font-medium text-[#6A5B60] dark:text-[#D2C0C5]">
                                  {rec.unit}
                                </span>
                              </p>
                              {rec.source && rec.source !== 'manual' && (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#FFF1E8] dark:bg-[#34282C] text-[10px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                                  <Smartphone className="w-2.5 h-2.5" />
                                  {cStr.sourceLabels[rec.source]}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] truncate tabular-nums">
                              {owner?.name} ·{' '}
                              {formatHistoryDateLabel(rec.date, settings.language)} ·{' '}
                              {rec.timeLabel}
                              {rec.context ? ` · ${rec.context}` : ''}
                            </p>
                            {rec.note && (
                              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 line-clamp-1">
                                {rec.note}
                              </p>
                            )}
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => onOpenEditVital(rec)}
                          aria-label={ext.editVitalTitle}
                          className="min-w-[40px] min-h-[40px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        </div>
      )}

      {/* SUBTAB 2: SYMPTOMS, ALLERGIES, VACCINATIONS & HEALTH HISTORY */}
      {subTab === 'records' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
          {/* Symptoms Log */}
          <section
            aria-label="Symptoms log"
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.symptoms} ({scopedSymptoms.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenAddSymptom}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2 whitespace-nowrap"
              >
                + {strings.logSymptom}
              </button>
            </div>

            {scopedSymptoms.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noSymptomsLogged}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddSymptom}
                  className="mt-1.5 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {ext.recordSymptomObs}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                {scopedSymptoms.map((sym) => {
                  const owner = memberById[sym.memberId];
                  return (
                    <div
                      key={sym.id}
                      className="p-4 sm:px-5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {sym.name}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                          {owner?.name} · {ext.symptomIntensity[sym.intensity]} ·{' '}
                          <span
                            className={
                              sym.status === 'Ongoing'
                                ? 'font-semibold text-[#B83D4C] dark:text-[#FFB3AC]'
                                : 'font-medium'
                            }
                          >
                            {ext.symptomStatus[sym.status]}
                          </span>{' '}
                          · {formatHistoryDateLabel(sym.date, settings.language)}
                        </p>
                        {sym.notes && (
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1 leading-relaxed">
                            {sym.notes}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => onToggleSymptomStatus(sym.id)}
                          className="min-h-[36px] px-2.5 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[11px] font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] whitespace-nowrap"
                        >
                          {sym.status === 'Ongoing' ? ext.markResolved : ext.reopen}
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEditSymptom(sym)}
                          aria-label={ext.editSymptomTitle}
                          className="min-w-[36px] min-h-[36px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C]"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Allergies */}
          <section
            aria-label={strings.allergies}
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.allergies} ({scopedAllergies.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenAddAllergy}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2 whitespace-nowrap"
              >
                + {ext.addAllergy}
              </button>
            </div>

            {scopedAllergies.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noAllergiesRecorded}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddAllergy}
                  className="mt-1.5 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {ext.addAllergySensitivity}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                {scopedAllergies.map((alg) => {
                  const owner = memberById[alg.memberId];
                  return (
                    <div
                      key={alg.id}
                      className="p-4 sm:px-5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {alg.allergen}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                          {owner?.name} · {ext.allergyCategory[alg.category]} ·{' '}
                          <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                            {ext.symptomIntensity[alg.severity]}
                          </span>
                        </p>
                        <p className="text-xs text-[#302629] dark:text-[#FFF6F1]/90 mt-1">
                          {alg.reaction}
                        </p>
                        {alg.notes && (
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                            {alg.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEditAllergy(alg)}
                        aria-label={ext.editAllergyTitle}
                        className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Vaccinations */}
          <section
            aria-label={strings.vaccinations}
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Syringe className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.vaccinations} ({scopedVaccinations.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenAddVaccination}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2 whitespace-nowrap"
              >
                + {ext.addVaccine}
              </button>
            </div>

            {scopedVaccinations.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noVaccinesYet}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddVaccination}
                  className="mt-1.5 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {ext.recordImmunization}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                {scopedVaccinations.map((vac) => {
                  const owner = memberById[vac.memberId];
                  return (
                    <div
                      key={vac.id}
                      className="p-4 sm:px-5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {vac.vaccineName}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                          {owner?.name} · {vac.doseLabel} · {ext.received}{' '}
                          {vac.dateAdministered}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                          {vac.provider}
                          {vac.lotNumber ? ` · ${ext.lot} ${vac.lotNumber}` : ''}
                          {vac.nextDueDate ? ` · ${ext.next} ${vac.nextDueDate}` : ''}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEditVaccination(vac)}
                        aria-label={ext.editVaccineTitle}
                        className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Health History */}
          <section
            aria-label={strings.healthHistory}
            className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#302629]/7 dark:border-white/10 flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <ClipboardList className="w-4 h-4 text-[#D95765] dark:text-[#F28B83]" />
                <h2 className="font-display text-lg font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.healthHistory} ({scopedHealthHistory.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={onOpenAddHealthHistory}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2 whitespace-nowrap"
              >
                + {ext.addEntry}
              </button>
            </div>

            {scopedHealthHistory.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noHistoryYet}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddHealthHistory}
                  className="mt-1.5 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {ext.addPastVisit}
                </button>
              </div>
            ) : (
              <div className="divide-y divide-[#302629]/7 dark:divide-white/10">
                {scopedHealthHistory.map((item) => {
                  const owner = memberById[item.memberId];
                  return (
                    <div
                      key={item.id}
                      className="p-4 sm:px-5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                          {item.title}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                          {owner?.name} · {ext.healthHistoryCategory[item.category]} ·{' '}
                          {item.date}
                        </p>
                        <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                          {item.provider}
                        </p>
                        {item.notes && (
                          <p className="text-xs text-[#302629] dark:text-[#FFF6F1]/90 mt-1 leading-relaxed">
                            {item.notes}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEditHealthHistory(item)}
                        aria-label={ext.editHistoryTitle}
                        className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* SUBTAB 3: MEDICAL DOCUMENT ORGANIZATION */}
      {subTab === 'documents' && (
        <section
          aria-label="Medical document organization"
          className="space-y-4"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-[#6A5B60] dark:text-[#D2C0C5] absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={docSearch}
                onChange={(e) => setDocSearch(e.target.value)}
                placeholder={strings.searchDocuments}
                aria-label={strings.medicalDocuments}
                className="w-full min-h-[44px] ps-10 pe-4 py-2 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/10 dark:border-white/12 text-sm text-[#302629] dark:text-[#FFF6F1] placeholder:text-[#6A5B60]/70 dark:placeholder:text-[#D2C0C5]/60 focus:outline-none focus:border-[#D95765]"
              />
            </div>
            <button
              type="button"
              onClick={onOpenAddDocument}
              className="inline-flex items-center justify-center gap-1.5 min-h-[44px] px-4 rounded-2xl bg-[#D95765] text-white text-sm font-semibold hover:bg-[#C54856] whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{ext.addDocument}</span>
            </button>
          </div>

          <div
            role="group"
            aria-label={strings.medicalDocuments}
            className="flex flex-wrap items-center gap-1.5 pb-1"
          >
            {DOC_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setDocCategory(cat)}
                className={`min-h-[36px] px-3.5 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  docCategory === cat
                    ? 'bg-[#302629] dark:bg-[#D95765] text-white'
                    : 'bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 text-[#6A5B60] dark:text-[#D2C0C5]'
                }`}
              >
                {ext.docCategory[cat]}
              </button>
            ))}
          </div>

          {scopedDocuments.length === 0 ? (
            <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-8 text-center">
              <FolderOpen className="w-8 h-8 text-[#F28B83] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {ext.noDocumentsMatch}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
                {ext.docsEmptyHint}
              </p>
              <button
                type="button"
                onClick={onOpenAddDocument}
                className="mt-3 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
              >
                + {ext.addFirstDocument}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {scopedDocuments.map((doc) => {
                const owner = memberById[doc.memberId];
                return (
                  <article
                    key={doc.id}
                    className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-4 sm:p-5 flex flex-col justify-between gap-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-10 h-10 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83] flex items-center justify-center shrink-0">
                          <FileText className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] leading-snug">
                            {doc.title}
                          </p>
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                            {owner?.name} · {ext.docCategory[doc.category]} · {doc.date}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenEditDocument(doc)}
                        aria-label={ext.editDocTitle}
                        className="min-w-[38px] min-h-[38px] rounded-xl flex items-center justify-center text-[#6A5B60] dark:text-[#D2C0C5] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] shrink-0"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] space-y-1">
                      <p className="truncate">
                        {ext.folder}:{' '}
                        <span className="font-medium text-[#302629] dark:text-[#FFF6F1]">
                          {doc.folder}
                        </span>{' '}
                        · {doc.provider}
                      </p>
                      <p className="truncate tabular-nums">
                        {doc.fileName} · {doc.fileSizeLabel}
                      </p>
                      {doc.notes && (
                        <p className="pt-1 text-[#302629] dark:text-[#FFF6F1]/90 leading-relaxed">
                          {doc.notes}
                        </p>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      )}

      {/* SUBTAB 4: MEDICATION CABINET & DOSE HISTORY */}
      {subTab === 'medications' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Medication Cabinet & Stock Tracking */}
          <section
            aria-label={strings.medicationCabinet}
            className="lg:col-span-7"
          >
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.medicationCabinet}
                </h2>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {ext.cabinetDesc}
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenAddMedication}
                className="text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px] px-2 whitespace-nowrap"
              >
                + {strings.addMed}
              </button>
            </div>

            {filteredMeds.length === 0 ? (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noMedsTracked}
                </p>
                <button
                  type="button"
                  onClick={onOpenAddMedication}
                  className="mt-2 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:underline min-h-[36px]"
                >
                  {ext.addAMedication}
                </button>
              </div>
            ) : (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10 overflow-hidden">
                {filteredMeds.map((med) => {
                  const owner = memberById[med.memberId];
                  const pct = Math.min(
                    100,
                    Math.round(
                      (med.remainingUnits / Math.max(1, med.totalUnits)) * 100
                    )
                  );
                  const low = isLowStock(med);
                  const daysLeft = estimateDaysRemaining(med);

                  return (
                    <div key={med.id} className="p-4 sm:p-5 space-y-3">
                      <div className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onInspectMedication(med)}
                          className="flex items-start gap-3 text-start min-w-0 flex-1 focus-visible:outline-2 focus-visible:outline-[#D95765] rounded-xl"
                        >
                          <span
                            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                              low
                                ? 'bg-[#FFE7E3] dark:bg-[#49252B] text-[#B83D4C] dark:text-[#FFB3AC]'
                                : 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83]'
                            }`}
                          >
                            <Pill className="w-5 h-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-[15px] font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                                {med.name}
                              </p>
                              <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] shrink-0">
                                {med.dosage}
                              </span>
                            </div>
                            <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 truncate tabular-nums">
                              {owner?.name} ·{' '}
                              {formatScheduleSummary(med, settings.language)}
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => onEditMedication(med)}
                          aria-label={ext.editMedTitle(med.name)}
                          className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-xl text-[#6A5B60] dark:text-[#D2C0C5] hover:text-[#302629] dark:hover:text-[#FFF6F1] hover:bg-[#FFF1E8] dark:hover:bg-[#34282C] transition-colors shrink-0"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-3 ps-0 sm:ps-[52px]">
                        <div className="flex-1 min-w-[160px] space-y-1.5">
                          <div className="h-1.5 rounded-full bg-[#FFF1E8] dark:bg-[#34282C] overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-300 ${
                                low ? 'bg-[#D95765]' : 'bg-[#F28B83]'
                              }`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <p className="text-xs tabular-nums text-[#6A5B60] dark:text-[#D2C0C5]">
                            <span
                              className={
                                low
                                  ? 'font-semibold text-[#B83D4C] dark:text-[#FFB3AC]'
                                  : 'font-semibold text-[#302629] dark:text-[#FFF6F1]'
                              }
                            >
                              {med.remainingUnits}/{med.totalUnits}{' '}
                              {med.unitLabel}
                            </span>
                            {daysLeft !== null && ` · ${ext.daysLeft(daysLeft)}`}
                            {low && ` · ${ext.lowStock}`}
                          </p>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => onAdjustStock(med.id, -1)}
                            aria-label={`-1 ${med.name}`}
                            className="min-w-[36px] min-h-[36px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onAdjustStock(med.id, 1)}
                            aria-label={`+1 ${med.name}`}
                            className="min-w-[36px] min-h-[36px] rounded-xl bg-[#FFF7F2] dark:bg-[#34282C] border border-[#302629]/10 dark:border-white/12 flex items-center justify-center text-[#302629] dark:text-[#FFF6F1] hover:border-[#F28B83]"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRefillMedication(med.id)}
                            className={`inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                              low
                                ? 'bg-[#D95765] text-white hover:bg-[#C54856]'
                                : 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B]'
                            }`}
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            <span>{low ? ext.refill : ext.restock}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* Medication History */}
          <section aria-label={strings.medicationHistory} className="lg:col-span-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-lg sm:text-xl font-semibold text-[#302629] dark:text-[#FFF6F1]">
                  {strings.medicationHistory}
                </h2>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                  {ext.historySubtitle}
                </p>
              </div>
              <span className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] tabular-nums">
                {ext.recordsCount(filteredHistory.length)}
              </span>
            </div>

            <div
              role="group"
              aria-label={strings.medicationHistory}
              className="grid grid-cols-4 gap-1 p-1 rounded-2xl bg-[#FFF1E8] dark:bg-[#261E21] mb-3"
            >
              {(['all', 'taken', 'snoozed', 'skipped'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setHistoryFilter(st)}
                  className={`min-h-[34px] px-2 py-1 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                    historyFilter === st
                      ? 'bg-white dark:bg-[#34282C] text-[#302629] dark:text-[#FFF6F1] shadow-xs'
                      : 'text-[#6A5B60] dark:text-[#D2C0C5]'
                  }`}
                >
                  {st === 'all' ? strings.all : ext.doseStatus[st]}
                </button>
              ))}
            </div>

            {filteredHistory.length === 0 ? (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 p-6 text-center">
                <p className="text-sm font-medium text-[#302629] dark:text-[#FFF6F1]">
                  {ext.noMedRecordsMatch}
                </p>
                <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-1">
                  {ext.medRecordsEmptyHint}
                </p>
              </div>
            ) : (
              <div className="rounded-[24px] bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10 overflow-hidden">
                {filteredHistory.slice(0, 10).map((rec) => {
                  const owner = memberById[rec.memberId];
                  return (
                    <div
                      key={rec.id}
                      className="p-4 flex items-start justify-between gap-3"
                    >
                      <div className="flex items-start gap-2.5 min-w-0">
                        <span
                          className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 ${
                            rec.status === 'taken'
                              ? 'bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83]'
                              : rec.status === 'snoozed'
                                ? 'bg-[#FFE7E3] dark:bg-[#49252B] text-[#B83D4C] dark:text-[#FFB3AC]'
                                : 'bg-[#F5ECE8] dark:bg-[#34282C] text-[#6A5B60] dark:text-[#D2C0C5]'
                          }`}
                        >
                          {rec.status === 'taken' ? (
                            <Check className="w-4 h-4" />
                          ) : rec.status === 'snoozed' ? (
                            <AlarmClock className="w-4 h-4" />
                          ) : (
                            <SkipForward className="w-4 h-4" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                            {rec.medicationName}
                          </p>
                          <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                            <span>{owner?.name ?? strings.tabs.family}</span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-semibold text-[#B83D4C] dark:text-[#FFB3AC]">
                              {ext.doseStatus[rec.status]}
                            </span>
                            {rec.snoozedUntil
                              ? ` ${ext.untilWord} ${rec.snoozedUntil}`
                              : ''}
                          </p>
                          <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                            {formatHistoryDateLabel(rec.date, settings.language)} ·{' '}
                            {formatTime24To12(rec.scheduledTime)} ·{' '}
                            {ext.loggedAt(rec.recordedAtLabel)}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => onUndoRecord(rec.id)}
                        className="inline-flex items-center gap-1 min-h-[36px] px-2.5 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#B83D4C] dark:text-[#FFB3AC] text-xs font-semibold hover:bg-[#FFD4B8]/70 dark:hover:bg-[#49252B] transition-colors shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>{strings.undo}</span>
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* Quiet Personal Record-Keeping Disclaimer */}
      <div className="p-3.5 rounded-2xl bg-white/75 dark:bg-[#261E21]/80 border border-[#302629]/8 dark:border-white/10 flex items-start gap-2.5 text-xs text-[#6A5B60] dark:text-[#D2C0C5]">
        <Info className="w-4 h-4 text-[#D95765] dark:text-[#F28B83] shrink-0 mt-0.5" />
        <p className="leading-relaxed">{strings.healthDisclaimer}</p>
      </div>
    </div>
  );
}
