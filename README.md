# LiGre query interface

LiGre Query Interface - A tool for querying the LiGre Lemma Bank.

You can use the tool right now at: https://ligre-lod.github.io/query-interface/

The interface needs no server. It queries the LiGre Knowledge Base as one
[Rete](https://caviri.github.io/rete/) file, `ligre.rete`, which is published
next to it: the queries run in the browser (in a web worker) and read only the
parts of the file they need, with HTTP range requests. The file is built by
`scripts/build_rete.py` in [ligre_lemmabank](https://github.com/ligre-lod/ligre_lemmabank)
and attached to each of its releases.

- **Search**: filter the lemmas by written form (a regular expression), part of
  speech and gender, copy the SPARQL query, or download the results as CSV.
- **Resource pages**: `?iri=<IRI>` shows a resource of the knowledge base (a
  lemma, a corpus token, a dataset) with its statements and the resources that
  link to it, e.g.
  [lemma 15308](https://ligre-lod.github.io/query-interface/?iri=https://w3id.org/ligre/data/id/lemma/15308).
- **SPARQL**: the *LiGre Toolkit* menu opens the file in the Rete playground,
  where any SPARQL query can be run on it.

## Running locally

```bash
git clone git@github.com:ligre-lod/query-interface.git
cd query-interface/apps/frontend
pnpm install
pnpm run data
pnpm dev
```

Browse to localhost:3000/query-interface to view the application.

`pnpm run data` puts the knowledge base in `public/data/ligre.rete`: the file
built in a [ligre_lemmabank](https://github.com/ligre-lod/ligre_lemmabank)
checkout next to this repository (`python scripts/build_rete.py` there), or else
the file of the latest release. `pnpm run data <path or URL>` takes another file.

## Deployment

The *Deploy Pages* workflow builds the interface and publishes it on GitHub
Pages with `data/ligre.rete` of a release of ligre_lemmabank: the release in the
`LIGRE_RELEASE` repository variable (e.g. `v0.9.0`), or the latest release.
`docker-compose.yml` serves the interface with a local `ligre.rete`
(`LIGRE_RETE`, by default `../ligre_lemmabank/rete/ligre.rete`).
