/// <reference lib="webworker" />
// Runs SPARQL queries against the LiGre .rete file. The engine reads the file lazily with HTTP range requests,
// which needs synchronous requests, so it runs in a worker rather than on the main thread.
import { type Graph, open, Term } from 'rete-graph';

export interface SparqlTerm {
  type: 'uri' | 'literal' | 'bnode';
  value: string;
  datatype?: string;
  'xml:lang'?: string;
}

export interface WorkerRequest {
  id: number;
  url: string;
  query: string;
}

export type WorkerResponse =
  | { id: number; vars: string[]; bindings: Record<string, SparqlTerm>[] }
  | { id: number; error: string };

interface RawResult {
  kind: string;
  vars: string[];
  rows: Record<string, string>[];
}

const XSD_STRING = 'http://www.w3.org/2001/XMLSchema#string';
const RDF_LANG_STRING = 'http://www.w3.org/1999/02/22-rdf-syntax-ns#langString';

let graph: Promise<Graph> | null = null;
let graphUrl = '';

function toSparqlTerm(token: string): SparqlTerm {
  const term = Term.parse(token);
  if (term.kind === 'iri') return { type: 'uri', value: term.value };
  if (term.kind === 'bnode') return { type: 'bnode', value: term.value };
  const literal: SparqlTerm = { type: 'literal', value: term.value };
  if (term.lang) literal['xml:lang'] = term.lang;
  else if (term.datatype && term.datatype !== XSD_STRING && term.datatype !== RDF_LANG_STRING) {
    literal.datatype = term.datatype;
  }
  return literal;
}

function getGraph(url: string): Promise<Graph> {
  if (!graph || graphUrl !== url) {
    graphUrl = url;
    graph = open(url).catch((error) => {
      graph = null;
      throw error;
    });
  }
  return graph;
}

self.onmessage = async (event: MessageEvent<WorkerRequest>) => {
  const { id, url, query } = event.data;
  let response: WorkerResponse;
  try {
    const result = (await getGraph(url)).queryRaw(query) as RawResult;
    if (result.kind !== 'select') {
      throw new Error(`only SELECT queries are supported, not ${result.kind}`);
    }
    response = {
      id,
      vars: result.vars,
      bindings: result.rows.map((row) =>
        Object.fromEntries(
          Object.entries(row).map(([name, token]) => [name, toSparqlTerm(token)]),
        ),
      ),
    };
  } catch (error) {
    response = { id, error: error instanceof Error ? error.message : String(error) };
  }
  self.postMessage(response);
};
