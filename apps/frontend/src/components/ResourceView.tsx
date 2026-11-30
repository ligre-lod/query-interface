import { ArrowBack, OpenInNew } from '@mui/icons-material';
import {
  Alert,
  Box,
  CircularProgress,
  Divider,
  Link,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from '@mui/material';
import type React from 'react';
import { useEffect, useState } from 'react';
import { getRuntimeConfig } from '../utils/config';
import type { SparqlTerm } from '../utils/rete';
import {
  compact,
  describe,
  INCOMING_LIMIT,
  isQueryableIri,
  type Resource,
  resourcePageUrl,
  type Statement,
} from '../utils/resource';

interface ResourceViewProps {
  iri: string;
}

const IriLink: React.FC<{ iri: string; labels: Record<string, string>; local: string }> = ({
  iri,
  labels,
  local,
}) => {
  const label = labels[iri];
  if (iri.startsWith(local)) {
    return (
      <Link href={resourcePageUrl(iri)} title={iri}>
        {label ?? compact(iri)}
      </Link>
    );
  }
  return (
    <Link href={iri} target="_blank" rel="noopener noreferrer" title={iri}>
      {label ?? compact(iri)}
      <OpenInNew sx={{ fontSize: '0.8em', ml: 0.5, verticalAlign: 'middle' }} />
    </Link>
  );
};

const Value: React.FC<{ term: SparqlTerm; labels: Record<string, string>; local: string }> = ({
  term,
  labels,
  local,
}) => {
  if (term.type === 'uri') return <IriLink iri={term.value} labels={labels} local={local} />;
  if (term.type === 'bnode') return <Typography component="span" color="text.secondary">[ ]</Typography>;
  return (
    <span>
      {term.value}
      {(term['xml:lang'] || term.datatype) && (
        <Typography component="span" variant="caption" color="text.secondary" sx={{ ml: 0.75 }}>
          {term['xml:lang'] ? `@${term['xml:lang']}` : compact(term.datatype as string)}
        </Typography>
      )}
    </span>
  );
};

const Statements: React.FC<{ statements: Statement[]; labels: Record<string, string>; local: string }> = ({
  statements,
  labels,
  local,
}) => (
  <Table size="small">
    <TableBody>
      {statements.map((statement, index) => (
        <TableRow key={`${statement.predicate}-${statement.value.value}-${index}`}>
          <TableCell sx={{ width: '30%', verticalAlign: 'top' }}>
            <IriLink iri={statement.predicate} labels={{}} local={local} />
          </TableCell>
          <TableCell>
            {statement.nested.length > 0 ? (
              <Statements statements={statement.nested} labels={labels} local={local} />
            ) : (
              <Value term={statement.value} labels={labels} local={local} />
            )}
          </TableCell>
        </TableRow>
      ))}
    </TableBody>
  </Table>
);

const ResourceView: React.FC<ResourceViewProps> = ({ iri }) => {
  const [resource, setResource] = useState<Resource | null>(null);
  const [local, setLocal] = useState<string>('https://w3id.org/ligre/');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isQueryableIri(iri)) {
      setError(`${iri} is not an IRI`);
      return;
    }
    getRuntimeConfig().then((config) => setLocal(`${config.iriBaseUrl.replace(/\/$/, '')}/`));
    describe(iri)
      .then(setResource)
      .catch((reason) => setError(reason instanceof Error ? reason.message : String(reason)));
  }, [iri]);

  const searchUrl = new URL(document.baseURI);
  searchUrl.search = '';

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Link href={searchUrl.href} sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
        <ArrowBack fontSize="small" /> Search
      </Link>
      <Paper elevation={0} sx={{ p: 3 }}>
        <Typography variant="h6" sx={{ fontWeight: 600 }}>
          {resource?.labels[iri] ?? compact(iri)}
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ wordBreak: 'break-all', mb: 2 }}>
          {iri}
        </Typography>
        <Divider sx={{ mb: 2 }} />
        {error ? (
          <Alert severity="error">{error}</Alert>
        ) : !resource ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
            <CircularProgress />
          </Box>
        ) : resource.outgoing.length === 0 && resource.incomingCount === 0 ? (
          <Typography variant="body2" color="text.secondary">
            The LiGre Knowledge Base has no statements about this resource.
          </Typography>
        ) : (
          <TableContainer>
            <Statements statements={resource.outgoing} labels={resource.labels} local={local} />
          </TableContainer>
        )}
      </Paper>
      {resource && resource.incomingCount > 0 && (
        <Paper elevation={0} sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            Linked from ({resource.incomingCount})
          </Typography>
          {resource.incomingCount > INCOMING_LIMIT && (
            <Typography variant="body2" color="text.secondary">
              The first {INCOMING_LIMIT} are shown.
            </Typography>
          )}
          <Divider sx={{ my: 2 }} />
          <TableContainer>
            <Table size="small">
              <TableBody>
                {resource.incoming.map(({ subject, predicate }) => (
                  <TableRow key={`${subject}-${predicate}`}>
                    <TableCell sx={{ width: '30%' }}>
                      <IriLink iri={predicate} labels={{}} local={local} />
                    </TableCell>
                    <TableCell>
                      <IriLink iri={subject} labels={resource.labels} local={local} />
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Paper>
      )}
    </Box>
  );
};

export default ResourceView;
