/**
 * Host Config Types
 */

export interface HostConfig {
  app: {
    title: string;
    version: string;
    environment: 'development' | 'staging' | 'production';
  };
  auth: {
    mockEnabled: boolean;
    endpoints: {
      login: string;
      refresh: string;
      logout: string;
    };
  };
  theme: {
    defaultMode: 'light' | 'dark';
  };
}

export interface EnvironmentConfig {
  APP_TITLE: string;
  BASE_URL: string;
  ENDPOINT_AUTH?: string;
  [key: string]: any;
}
