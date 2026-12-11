import type { FamilyMember, VitalRecord } from '../types/famivelle';
import type { ActiveSheetState } from '../components/CareSheets';

export function profileTarget(sheet: ActiveSheetState, profile: string, members: FamilyMember[]) {
  if (!sheet) return null;
  const explicit = 'defaultMemberId' in sheet ? sheet.defaultMemberId
    : sheet.type === 'wellness-checkin' ? sheet.memberId
    : sheet.type === 'add-care-task' ? sheet.forMemberId : undefined;
  return [explicit, profile, members.length === 1 ? members[0].id : undefined]
    .find(id => !!id && members.some(member => member.id === id)) ?? null;
}

export function forProfile(sheet: NonNullable<ActiveSheetState>, id: string): ActiveSheetState {
  switch (sheet.type) {
    case 'add-medication':
    case 'add-appointment':
    case 'add-reminder':
    case 'add-vital':
    case 'add-symptom':
    case 'add-allergy':
    case 'add-vaccination':
    case 'add-health-history':
    case 'add-document':
      return { ...sheet, defaultMemberId: id };
    case 'wellness-checkin':
      return { ...sheet, memberId: id };
    case 'add-care-task':
      return { ...sheet, forMemberId: id };
    default:
      return sheet;
  }
}

export function visibleMeasurements(records: VitalRecord[], members: FamilyMember[], ownProfile?: string) {
  const visible = new Set(members.filter(m => m.sharesVitals === true || m.id === ownProfile).map(m => m.id));
  return records.filter(record => visible.has(record.memberId));
}
