import { getRuntimeConfig } from './config';
import type { SparqlTerm, WorkerRequest, WorkerResponse } from './rete.worker';

export type { SparqlTerm };

export interface SparqlResponse {
  head: { vars: string[] };
  results: { bindings: Record<string, SparqlTerm>[] };
}

let worker: Worker | null = null;
let nextId = 0;
const pending = new Map<
  number,
  { resolve: (response: SparqlResponse) => void; reject: (error: Error) => void }
>();

function getWorker(): Worker {
  if (!worker) {
    worker = new Worker(new URL('./rete.worker.ts', import.meta.url), { type: 'module' });
    worker.onmessage = (event: MessageEvent<WorkerResponse>) => {
      const response = event.data;
      const request = pending.get(response.id);
      if (!request) return;
      pending.delete(response.id);
      if ('error' in response) {
        request.reject(new Error(response.error));
      } else {
        request.resolve({ head: { vars: response.vars }, results: { bindings: response.bindings } });
      }
    };
  }
  return worker;
}

/** The absolute URL of the LiGre .rete file. */
export async function reteFileUrl(): Promise<string> {
  const { reteUrl } = await getRuntimeConfig();
  return new URL(reteUrl, document.baseURI).href;
}

/** Run a SPARQL SELECT query against the LiGre .rete file. */
export async function query(sparql: string): Promise<SparqlResponse> {
  const url = await reteFileUrl();
  return new Promise((resolve, reject) => {
    const id = nextId++;
    pending.set(id, { resolve, reject });
    getWorker().postMessage({ id, url, query: sparql } satisfies WorkerRequest);
  });
}

function csvValue(value: string): string {
  return /[",\r\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
}

/** The result as SPARQL 1.1 CSV, as the endpoint returned it for format=text/csv. */
export function toCsv(response: SparqlResponse): string {
  const { vars } = response.head;
  const lines = [vars.map(csvValue).join(',')];
  for (const binding of response.results.bindings) {
    lines.push(vars.map((name) => csvValue(binding[name]?.value ?? '')).join(','));
  }
  return `${lines.join('\r\n')}\r\n`;
}
