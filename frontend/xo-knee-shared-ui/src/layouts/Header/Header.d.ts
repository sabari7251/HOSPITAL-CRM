import React from 'react';
/** Notification shape the header renders (mapped from the DB-backed API). */
export interface HeaderNotification {
    id: string;
    title: string;
    message?: string;
    read: boolean;
    time: string;
    severity?: 'info' | 'success' | 'warning' | 'error';
    /** Optional deep link to open when the notification is clicked. */
    actionUrl?: string;
}
export interface HeaderProps {
    onMenuClick?: () => void;
    onThemeToggle?: () => void;
    isDarkMode?: boolean;
    sidebarWidth?: number;
    onSearch?: (query: string) => void;
    /**
     * DB-backed notifications. When provided, the header renders these (and uses
     * the handlers below) instead of its internal placeholder list.
     */
    notifications?: HeaderNotification[];
    onMarkAllRead?: () => void;
    onDismiss?: (id: string) => void;
    onDismissAll?: () => void;
    /** Marks a single notification read (used on click-through). */
    onMarkRead?: (id: string) => void;
}
declare const Header: React.FC<HeaderProps>;
export default Header;
//# sourceMappingURL=Header.d.ts.map