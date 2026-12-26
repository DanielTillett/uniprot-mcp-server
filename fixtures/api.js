import axios from 'axios';

axios.defaults.adapter = async config => {
  const { url, params } = config;
  if (url.endsWith('/DOWN') || url.endsWith('/MISSING')) {
    throw new axios.AxiosError('unavailable', 'ERR_BAD_RESPONSE', config, null,
      { status: url.endsWith('/MISSING') ? 404 : 503 });
  }
  if (url.endsWith('/bogus')) throw new axios.AxiosError('invalid', 'ERR_BAD_REQUEST', config, null,
    { status: 400, data: { messages: ["The 'accession' value has invalid format."] } });
  if (url.endsWith('/ENTRY_HUMAN') || url.endsWith('/SECONDARY')) {
    return { config, data: { primaryAccession: 'PRIMARY', uniProtkbId: 'ENTRY_HUMAN',
      secondaryAccessions: ['SECONDARY'], entryType: 'Example' } };
  }
  if (url.endsWith('/OLD')) return { config, data: { primaryAccession: 'OLD', entryType: 'Inactive' } };
  if (url.endsWith('/REF')) return { config, data: { primaryAccession: 'REF',
    references: [{ citation: { citationCrossReferences: [{ database: 'PubMed', id: '1' }] } }] } };
  if (url.endsWith('/BAD')) return { config, data: '<html>maintenance</html>' };
  if (params?.format === 'gff') return { config, data: '##gff-version 3\n' };
  if (url.endsWith('/search')) return { config, data: { results: [], query: params.query } };
  return { config, data: { primaryAccession: 'EXAMPLE', entryType: 'Example' } };
};
