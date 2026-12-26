import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const client = new Client({ name: 'test', version: '1' });
before(async () => {
  await client.connect(new StdioClientTransport({
    command: process.execPath,
    args: ['--import', './fixtures/api.js', 'build/index.js'],
  }));
  const { tools } = await client.listTools();
  assert.deepEqual((await client.listResources()).resources, []);
  assert.ok(tools.some(tool => tool.name === 'search_proteins'));
});
after(() => client.close());

async function call(method, args) {
  const result = await client.callTool({ name: method, arguments: args });
  const text = result.content[0].text;
  if (result.isError) throw new Error(text);
  return JSON.parse(text);
}

test('returns JSON by default and groups search filters', async () => {
  assert.equal((await call('get_protein_info', { accession: 'EXAMPLE' })).primaryAccession, 'EXAMPLE');
  const result = await call('search_proteins', { query: 'a OR b', organism: 'test' });
  assert.equal(result.query, '(a OR b) AND organism_name:"test"');
  await assert.rejects(call('search_proteins', { query: 'a', size: 0.5 }), /size/);
});

test('keeps missing records distinct from invalid responses and outages', async () => {
  assert.equal((await call('validate_accession', { accession: 'MISSING' })).exists, false);
  for (const accession of ['BAD', 'DOWN']) await assert.rejects(call('validate_accession', { accession }));
});

test('fails a fully unsuccessful batch while retaining partial results', async () => {
  const result = await call('batch_protein_lookup', { accessions: ['EXAMPLE', 'DOWN'] });
  assert.equal(result.batchResults[1].success, false);
  await assert.rejects(call('batch_protein_lookup', { accessions: ['DOWN'] }), /unavailable/);
});

test('distinguishes malformed and inactive accessions and reads citation references', async () => {
  assert.equal((await call('validate_accession', { accession: 'bogus' })).isValid, false);
  const inactive = await call('validate_accession', { accession: 'OLD' });
  assert.equal(inactive.inactive, true);
  assert.equal(inactive.isValid, false);
  const refs = await call('get_literature_references', { accession: 'REF' });
  assert.equal(refs.pubmedReferences[0].id, '1');
  const search = await call('search_proteins', { query: 'example', organism: '9606' });
  assert.match(search.query, /organism_id:9606/);
});

test('accepts the advertised GFF format and searches by numeric GO ID', async () => {
  const result = await client.callTool({
    name: 'export_protein_data', arguments: { accession: 'EXAMPLE', format: 'gff' },
  });
  assert.ok(!result.isError);
  assert.match(result.content[0].text, /^##gff-version 3/);
  const search = await call('search_by_function', { goTerm: 'GO:0005524' });
  assert.equal(search.query, 'reviewed:true AND go:0005524');
});

test('matches entry names and secondary accessions but rejects unrelated records', async () => {
  for (const accession of ['ENTRY_HUMAN', 'SECONDARY']) {
    assert.equal((await call('get_protein_info', { accession })).primaryAccession, 'PRIMARY');
  }
  await assert.rejects(call('get_protein_info', { accession: 'UNRELATED' }), /different accession/);
});
