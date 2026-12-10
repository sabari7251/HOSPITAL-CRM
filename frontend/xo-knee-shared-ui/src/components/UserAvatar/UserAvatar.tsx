import React from 'react';
import Avatar from '@mui/material/Avatar';
import type { AvatarProps } from '@mui/material/Avatar';
import { ASSET_PATHS } from '../../models/assets';

export interface UserAvatarProps extends Omit<AvatarProps, 'src' | 'children'> {
  name: string;
  src?: string | null;
  size?: number;
  /** Use the bundled default admin photo (public/assets/images/avatars/admin.png) as fallback instead of initials. */
  useDefaultAdminPhoto?: boolean;
}

/** Deterministic color from a name so the same person always gets the same avatar color. */
function colorFromName(name: string): string {
  const palette = [
    'var(--brand-main)',
    'var(--secondary-main)',
    'var(--info-main)',
    'var(--success-main)',
    'var(--warning-dark)',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash + name.charCodeAt(i) * (i + 1)) % palette.length;
  }
  return palette[hash];
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

/**
 * Avatar for doctors/staff/patients. Renders the photo when `src`
 * resolves; otherwise falls back to initials on a deterministic
 * brand-derived background — used until real doctor photos are
 * supplied (see public/assets/images/avatars/).
 */
export function UserAvatar({
  name,
  src,
  size = 40,
  sx,
  useDefaultAdminPhoto = false,
  ...rest
}: UserAvatarProps) {
  const resolvedSrc = src ?? (useDefaultAdminPhoto ? ASSET_PATHS.images.defaultAdminAvatar : undefined);
  return (
    <Avatar
      src={resolvedSrc}
      alt={name}
      sx={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        fontWeight: 600,
        bgcolor: colorFromName(name),
        ...sx,
      }}
      {...rest}
    >
      {getInitials(name)}
    </Avatar>
  );
}
