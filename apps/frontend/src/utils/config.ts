interface RuntimeConfig {
  /** The base of the LiGre IRIs. */
  iriBaseUrl: string;
  /** The LiGre Knowledge Base as a .rete file, absolute or relative to the page. */
  reteUrl: string;
  /** The Rete playground, where the .rete file can be queried with any SPARQL query. */
  playgroundUrl: string;
}

const DEFAULT_CONFIG: RuntimeConfig = {
  iriBaseUrl: 'https://w3id.org/ligre',
  reteUrl: 'data/ligre.rete',
  playgroundUrl: 'https://caviri.github.io/rete/docs/playground.html',
};

let configPromise: Promise<RuntimeConfig> | null = null;

export function getRuntimeConfig(): Promise<RuntimeConfig> {
  if (!configPromise) {
    configPromise = fetch('/query-interface/config.json')
      .then((response) => {
        if (!response.ok) throw new Error(`status ${response.status}`);
        return response.json() as Promise<Partial<RuntimeConfig>>;
      })
      .then((config) => ({ ...DEFAULT_CONFIG, ...config }))
      .catch(() => DEFAULT_CONFIG);
  }
  return configPromise;
}
