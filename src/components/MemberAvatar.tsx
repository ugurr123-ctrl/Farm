import { useEffect, useState } from 'react';
import { FamilyMember } from '../types/famivelle';
import { CharacterAvatarArt, isCharacterAvatar } from './CharacterAvatarArt';

interface MemberAvatarProps {
  member: Pick<FamilyMember, 'name' | 'avatarUrl' | 'avatarBg' | 'accentColor'>;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  active?: boolean;
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<MemberAvatarProps['size']>, string> = {
  xs: 'w-7 h-7 text-xs',
  sm: 'w-9 h-9 text-xs',
  md: 'w-12 h-12 text-sm',
  lg: 'w-16 h-16 text-base',
  xl: 'w-20 h-20 text-lg',
};

export function MemberAvatar({
  member,
  size = 'md',
  active = false,
  className = '',
}: MemberAvatarProps) {
  const [imgError, setImgError] = useState(false);

  useEffect(() => {
    setImgError(false);
  }, [member.avatarUrl]);

  const initials =
    member.name
      .trim()
      .split(/\s+/)
      .map((part) => part[0])
      .join('')
      .slice(0, 2)
      .toUpperCase() || '?';

  const isChar = isCharacterAvatar(member.avatarUrl);

  return (
    <div
      className={`relative shrink-0 rounded-full overflow-hidden flex items-center justify-center font-semibold transition-transform duration-200 ${SIZE_CLASSES[size]} ${
        active
          ? 'ring-2 ring-[#D95765] ring-offset-2 ring-offset-[#FFF7F2] dark:ring-offset-[#1B1517]'
          : 'ring-1 ring-[#302629]/10 dark:ring-white/15'
      } ${className}`}
      style={{ backgroundColor: member.avatarBg || '#FFD4B8' }}
    >
      {isChar && member.avatarUrl ? (
        <CharacterAvatarArt avatarUrl={member.avatarUrl} />
      ) : member.avatarUrl && !imgError ? (
        <img
          src={member.avatarUrl}
          alt={member.name}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span
          className="font-display font-semibold tracking-tight"
          style={{ color: '#302629' }}
        >
          {initials}
        </span>
      )}
    </div>
  );
}
