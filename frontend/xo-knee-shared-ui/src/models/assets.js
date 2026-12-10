/**
 * Central registry of static asset paths served from /assets (public/assets
 * in the Host). Components reference these constants instead of hardcoding
 * path strings, so when more assets are dropped in, only this file needs
 * updating.
 *
 * Currently available (XO-Knees-OS/public/assets/...):
 *   logo/xolabslogo.png          — product logo (single file, used for both light/dark for now)
 *   images/avatars/admin.png     — default admin/staff avatar photo
 *
 * Not yet supplied — components fall back gracefully until these exist:
 *   images/illustrations/*.svg   — empty-state / error-state illustrations (UserAvatar
 *                                  falls back to initials, EmptyState/ErrorState fall
 *                                  back to MUI icons)
 */
export const ASSET_PATHS = {
    logo: {
        light: '/assets/logo/xolabslogo.png',
        dark: '/assets/logo/xolabslogo.png',
        favicon: '/assets/logo/xolabslogo.png',
    },
    images: {
        avatarsDir: '/assets/images/avatars/',
        defaultAdminAvatar: '/assets/images/avatars/admin.png',
        illustrationsDir: '/assets/images/illustrations/',
        emptyState: '/assets/images/illustrations/empty-state.svg',
        errorState: '/assets/images/illustrations/error-state.svg',
    },
};
//# sourceMappingURL=assets.js.map