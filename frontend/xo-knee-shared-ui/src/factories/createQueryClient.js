import { QueryClient } from '@tanstack/react-query';
/**
 * One QueryClient per running app (Host or an independently-run MFE).
 * When MFEs are loaded through the Host via Module Federation,
 * @tanstack/react-query is a federation singleton, so in that
 * scenario each MFE should use the Host's QueryClientProvider rather
 * than creating its own — call this only at the top of boots/Host.tsx
 * or inside an MFE's standalone dev entry point.
 */
export function createQueryClient() {
    return new QueryClient({
        defaultOptions: {
            queries: {
                refetchOnWindowFocus: false,
                retry: 1,
                staleTime: 30000,
            },
            mutations: {
                retry: 0,
            },
        },
    });
}
//# sourceMappingURL=createQueryClient.js.map