/**
 * MFE Remote Registry & Trusted URL Manager
 */

export interface RemoteConfig {
  name: string;
  url: string;
  scope: string;
  module: string;
}

class MfeRegistry {
  private remotes: Map<string, RemoteConfig> = new Map();

  public registerRemote(config: RemoteConfig): void {
    this.remotes.set(config.name, config);
  }

  public getRemote(name: string): RemoteConfig | undefined {
    return this.remotes.get(name);
  }

  public isRemoteRegistered(name: string): boolean {
    return this.remotes.has(name);
  }
}

export const mfeRegistry = new MfeRegistry();
