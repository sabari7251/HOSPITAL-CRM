import React from 'react';
import type { AvatarProps } from '@mui/material/Avatar';
export interface UserAvatarProps extends Omit<AvatarProps, 'src' | 'children'> {
    name: string;
    src?: string | null;
    size?: number;
    /** Use the bundled default admin photo (public/assets/images/avatars/admin.png) as fallback instead of initials. */
    useDefaultAdminPhoto?: boolean;
}
/**
 * Avatar for doctors/staff/patients. Renders the photo when `src`
 * resolves; otherwise falls back to initials on a deterministic
 * brand-derived background — used until real doctor photos are
 * supplied (see public/assets/images/avatars/).
 */
export declare function UserAvatar({ name, src, size, sx, useDefaultAdminPhoto, ...rest }: UserAvatarProps): React.JSX.Element;
//# sourceMappingURL=UserAvatar.d.ts.map