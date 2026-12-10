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
export declare const ASSET_PATHS: {
    readonly logo: {
        readonly light: "/assets/logo/xolabslogo.png";
        readonly dark: "/assets/logo/xolabslogo.png";
        readonly favicon: "/assets/logo/xolabslogo.png";
    };
    readonly images: {
        readonly avatarsDir: "/assets/images/avatars/";
        readonly defaultAdminAvatar: "/assets/images/avatars/admin.png";
        readonly illustrationsDir: "/assets/images/illustrations/";
        readonly emptyState: "/assets/images/illustrations/empty-state.svg";
        readonly errorState: "/assets/images/illustrations/error-state.svg";
    };
};
//# sourceMappingURL=assets.d.ts.map