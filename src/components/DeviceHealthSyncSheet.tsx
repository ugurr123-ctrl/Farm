import { useState } from 'react';
import {
  Activity,
  CheckCircle2,
  Droplet,
  HeartPulse,
  RefreshCw,
  Scale,
  ShieldCheck,
  Smartphone,
  Thermometer,
  Unplug,
  Watch,
} from 'lucide-react';
import {
  AppSettings,
  DeviceHealthSyncSettings,
  FamilyMember,
  HealthAppProvider,
  VitalType,
} from '../types/famivelle';
import { getStrings } from '../utils/i18n';
import { getConnectStrings } from '../utils/connectI18n';
import { BottomSheet } from './BottomSheet';

const VITAL_PERMISSION_ITEMS: {
  type: VitalType;
  icon: typeof HeartPulse;
}[] = [
  { type: 'heart_rate', icon: HeartPulse },
  { type: 'blood_pressure', icon: Activity },
  { type: 'blood_glucose', icon: Droplet },
  { type: 'temperature', icon: Thermometer },
  { type: 'weight', icon: Scale },
];

export function DeviceHealthSyncSheet({
  settings,
  members,
  defaultMemberId,
  onClose,
  onConnectAndSync,
  onUpdateHealthSync,
  onDisconnect,
}: {
  settings: AppSettings;
  members: FamilyMember[];
  defaultMemberId?: string;
  onClose: () => void;
  onConnectAndSync: (
    provider: HealthAppProvider,
    permissions: Record<VitalType, boolean>,
    shareWithFamily: boolean,
    autoSync: boolean,
    targetMemberId: string
  ) => void;
  onUpdateHealthSync: (next: DeviceHealthSyncSettings) => void;
  onDisconnect: () => void;
}) {
  const strings = getStrings(settings.language);
  const cStr = getConnectStrings(settings.language);

  const [provider, setProvider] = useState<HealthAppProvider>(
    settings.healthSync.provider ?? 'apple_health'
  );
  const [permissions, setPermissions] = useState<Record<VitalType, boolean>>({
    ...settings.healthSync.permissions,
  });
  const [shareWithFamily, setShareWithFamily] = useState(
    settings.healthSync.shareWithFamily
  );
  const [autoSync, setAutoSync] = useState(settings.healthSync.autoSync);
  const [targetMemberId, setTargetMemberId] = useState<string>(
    defaultMemberId && defaultMemberId !== 'all' ? defaultMemberId : 'all'
  );

  const enabledCount = Object.values(permissions).filter(Boolean).length;

  const togglePermission = (vt: VitalType) => {
    const next = { ...permissions, [vt]: !permissions[vt] };
    setPermissions(next);
    if (settings.healthSync.connected) {
      onUpdateHealthSync({
        ...settings.healthSync,
        provider,
        permissions: next,
        shareWithFamily,
        autoSync,
      });
    }
  };

  const handleToggleShare = () => {
    const nextVal = !shareWithFamily;
    setShareWithFamily(nextVal);
    if (settings.healthSync.connected) {
      onUpdateHealthSync({
        ...settings.healthSync,
        shareWithFamily: nextVal,
      });
    }
  };

  const handleToggleAutoSync = () => {
    const nextVal = !autoSync;
    setAutoSync(nextVal);
    if (settings.healthSync.connected) {
      onUpdateHealthSync({
        ...settings.healthSync,
        autoSync: nextVal,
      });
    }
  };

  const handleConnect = () => {
    const finalPerms =
      enabledCount > 0 ? permissions : { ...permissions, heart_rate: true };
    setPermissions(finalPerms);
    onConnectAndSync(
      provider,
      finalPerms,
      shareWithFamily,
      autoSync,
      targetMemberId
    );
  };

  const activeProviderLabel =
    provider === 'apple_health' ? cStr.appleHealthName : cStr.healthConnectName;

  return (
    <BottomSheet
      open
      onClose={onClose}
      title={cStr.healthSyncTitle}
      subtitle={cStr.healthSyncSubtitle}
    >
      <div className="space-y-5">
        {/* Connected Status Banner */}
        {settings.healthSync.connected && settings.healthSync.provider && (
          <div className="p-3.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#D95765]/30 flex items-start gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#D95765] dark:text-[#F28B83] shrink-0 mt-0.5" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {cStr.permissionPromptBanner(
                  settings.healthSync.provider === 'apple_health'
                    ? cStr.appleHealthName
                    : cStr.healthConnectName
                )}
              </p>
              {settings.healthSync.lastSyncedAt && (
                <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5 tabular-nums">
                  {cStr.lastSyncedLabel(settings.healthSync.lastSyncedAt)}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Choose Local Phone Health App */}
        <div>
          <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-2">
            {cStr.chooseHealthApp}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {(
              [
                {
                  id: 'apple_health' as const,
                  name: cStr.appleHealthName,
                  sub: cStr.appleHealthSub,
                  icon: HeartPulse,
                },
                {
                  id: 'health_connect' as const,
                  name: cStr.healthConnectName,
                  sub: cStr.healthConnectSub,
                  icon: Watch,
                },
              ] as const
            ).map((opt) => {
              const Icon = opt.icon;
              const active = provider === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setProvider(opt.id)}
                  aria-pressed={active}
                  className={`p-3.5 rounded-2xl border text-start flex items-center gap-3 transition-all ${
                    active
                      ? 'bg-[#FFF1E8] dark:bg-[#34282C] border-[#D95765] shadow-xs'
                      : 'bg-white dark:bg-[#261E21] border-[#302629]/10 dark:border-white/12 hover:border-[#F28B83]'
                  }`}
                >
                  <span
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                      active
                        ? 'bg-[#D95765] text-white'
                        : 'bg-[#FFF7F2] dark:bg-[#1B1517] text-[#D95765] dark:text-[#F28B83]'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                      {opt.name}
                    </span>
                    <span className="block text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] truncate">
                      {opt.sub}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Granular Health Metric Permissions */}
        <div>
          <div className="mb-2">
            <p className="text-xs font-semibold text-[#302629] dark:text-[#FFF6F1]">
              {cStr.permissionSectionTitle}
            </p>
            <p className="text-[11px] text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {cStr.permissionSectionDesc}
            </p>
          </div>

          <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
            {VITAL_PERMISSION_ITEMS.map(({ type, icon: Icon }) => {
              const checked = permissions[type];
              return (
                <div
                  key={type}
                  className="flex items-center justify-between gap-3 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#FFF1E8] dark:bg-[#34282C] text-[#D95765] dark:text-[#F28B83] flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1] truncate">
                      {strings.vitals[type]}
                    </span>
                  </div>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={checked}
                    aria-label={strings.vitals[type]}
                    onClick={() => togglePermission(type)}
                    className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 ${
                      checked
                        ? 'bg-[#D95765]'
                        : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
                    }`}
                  >
                    <span
                      className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                        checked
                          ? 'translate-x-6 rtl:-translate-x-6'
                          : 'translate-x-1 rtl:-translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>

        {/* Family Sharing & Auto Sync Preferences */}
        <div className="rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/8 dark:border-white/12 divide-y divide-[#302629]/7 dark:divide-white/10">
          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {cStr.shareVitalsToggle}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {cStr.shareVitalsDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={shareWithFamily}
              onClick={handleToggleShare}
              className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 ${
                shareWithFamily
                  ? 'bg-[#D95765]'
                  : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
              }`}
            >
              <span
                className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  shareWithFamily
                    ? 'translate-x-6 rtl:-translate-x-6'
                    : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-3 px-4 py-3.5">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-[#302629] dark:text-[#FFF6F1]">
                {cStr.autoSyncToggle}
              </p>
              <p className="text-xs text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
                {cStr.autoSyncDesc}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={autoSync}
              onClick={handleToggleAutoSync}
              className={`relative inline-flex items-center w-12 h-7 rounded-full transition-colors shrink-0 ${
                autoSync ? 'bg-[#D95765]' : 'bg-[#E7D8D1] dark:bg-[#493A3F]'
              }`}
            >
              <span
                className={`inline-block w-5 h-5 rounded-full bg-white shadow-xs transition-transform ${
                  autoSync
                    ? 'translate-x-6 rtl:-translate-x-6'
                    : 'translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        {/* Profile Target */}
        {members.length > 0 && (
          <div>
            <label
              htmlFor="hs-member-target"
              className="block text-xs font-semibold text-[#302629] dark:text-[#FFF6F1] mb-1.5"
            >
              {cStr.selectMemberToSync}
            </label>
            <select
              id="hs-member-target"
              value={targetMemberId}
              onChange={(e) => setTargetMemberId(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-sm text-[#302629] dark:text-[#FFF6F1] focus:outline-none focus:border-[#D95765]"
            >
              <option value="all">{cStr.allConnectedMembers}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Honest Native Bridge Notice */}
        <div className="p-3.5 rounded-2xl bg-[#FFF1E8] dark:bg-[#34282C] border border-[#FFD4B8] dark:border-white/12 flex items-start gap-3">
          <Smartphone className="w-4 h-4 text-[#B83D4C] dark:text-[#FFB3AC] shrink-0 mt-0.5" />
          <div className="text-xs text-[#302629] dark:text-[#FFF6F1] leading-relaxed">
            <p className="font-semibold">{cStr.nativeHealthNoticeTitle}</p>
            <p className="text-[#6A5B60] dark:text-[#D2C0C5] mt-0.5">
              {cStr.nativeHealthNoticeDesc}
            </p>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            onClick={handleConnect}
            className="w-full inline-flex items-center justify-center gap-2 min-h-[50px] rounded-2xl bg-[#D95765] text-white text-sm font-semibold shadow-sm shadow-[#D95765]/25 hover:bg-[#C54856] active:scale-[0.99] transition-all"
          >
            {settings.healthSync.connected ? (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>{cStr.syncReadingsNowBtn}</span>
              </>
            ) : (
              <>
                <ShieldCheck className="w-4 h-4" />
                <span>
                  {cStr.requestAllowBtn} ({activeProviderLabel})
                </span>
              </>
            )}
          </button>

          {settings.healthSync.connected && (
            <button
              type="button"
              onClick={() => {
                onDisconnect();
                onClose();
              }}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] rounded-2xl bg-white dark:bg-[#261E21] border border-[#302629]/12 dark:border-white/14 text-xs font-semibold text-[#B83D4C] dark:text-[#FFB3AC] hover:bg-[#FFE7E3]/60 dark:hover:bg-[#49252B] transition-colors"
            >
              <Unplug className="w-3.5 h-3.5" />
              <span>{cStr.disconnectBtn}</span>
            </button>
          )}
        </div>
      </div>
    </BottomSheet>
  );
}
