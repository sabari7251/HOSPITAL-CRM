export function useAuth() {
  return {
    user: {
      id: 'showcase-user',
      name: 'Showcase User',
      email: 'showcase@xo-knee.local',
      role: 'ADMIN',
    },
    isAuthenticated: true,
    logout: () => {},
  };
}
