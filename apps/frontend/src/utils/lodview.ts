import { getRuntimeConfig } from './config';

// The page of a LiGre IRI on the configured LodView host, or null for an IRI
// outside the LiGre namespace.
export async function lodviewPageUrl(iri: string): Promise<string | null> {
  const { lodviewUrl, iriBaseUrl } = await getRuntimeConfig();
  const iriBase = iriBaseUrl.replace(/\/$/, '');
  if (!iri.startsWith(`${iriBase}/`)) return null;
  return `${lodviewUrl.replace(/\/$/, '')}${iri.slice(iriBase.length)}`;
}

// `?iri=<IRI>` opens the page of that resource. w3id.org sends browsers here,
// so that the resource pages can later be served by this interface itself; for
// now they are on LodView. Resolves to true when the browser is being sent there.
export async function redirectIriParameter(): Promise<boolean> {
  const iri = new URLSearchParams(window.location.search).get('iri');
  if (!iri) return false;
  const pageUrl = await lodviewPageUrl(iri);
  if (!pageUrl) return false;
  window.location.replace(pageUrl);
  return true;
}
