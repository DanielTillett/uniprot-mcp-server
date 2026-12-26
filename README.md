# Unofficial UniProt MCP server

Search protein records and read annotations, references and evidence.

Check the organism and accession before comparing entries. A search by name can match several proteins.

## Connect a client

Use Node.js 26 or later. Run these commands in the repository directory.

```sh
npm ci
npm test
```

Replace `/absolute/path/to` with the directory that contains your checkout. Add this entry to your client’s Model Context Protocol (MCP) configuration. The client starts the server over standard input and output.

```json
{
  "mcpServers": {
    "uniprot": {
      "command": "node",
      "args": [
        "/absolute/path/to/uniprot-mcp-server/build/index.js"
      ]
    }
  }
}
```

### Run with Docker

From the checkout, build the image with `docker build -t uniprot-mcp .`. To use the image in your client, replace `node` with `docker` and set `args` to `["run", "--rm", "-i", "uniprot-mcp"]`. Keep standard input open and leave the terminal option off.

## Try a request

Select `search_by_gene` in your MCP client. Pass this JSON as the tool arguments.

```json
{
  "gene": "HBA1",
  "organism": "Homo sapiens",
  "size": 1
}
```

## Use with BioClaw

Set `UNIPROT_MCP_SERVER_PATH` in BioClaw’s `.env` to the absolute path of this checkout. Run `npm run test:proteins` from BioClaw to check the [whole suite](https://github.com/DanielTillett/bioclaw/blob/main/docs/servers.md). Prepare the other servers in the suite first.

## Operation reference

The server exposes 26 tools and 26 operations.

These tools take arguments directly. Use `tools/list` for the full schema. A dash means that the schema has no required fields.

| Tool | Required fields |
| --- | --- |
| `search_proteins` | `query` |
| `get_protein_info` | `accession` |
| `search_by_gene` | `gene` |
| `get_protein_sequence` | `accession` |
| `get_protein_features` | `accession` |
| `compare_proteins` | `accessions` |
| `get_protein_homologs` | `accession` |
| `get_protein_orthologs` | `accession` |
| `get_phylogenetic_info` | `accession` |
| `get_protein_structure` | `accession` |
| `get_protein_domains_detailed` | `accession` |
| `get_protein_variants` | `accession` |
| `analyze_sequence_composition` | `accession` |
| `get_protein_pathways` | `accession` |
| `get_protein_interactions` | `accession` |
| `search_by_function` | — |
| `search_by_localization` | `localization` |
| `batch_protein_lookup` | `accessions` |
| `advanced_search` | — |
| `search_by_taxonomy` | — |
| `get_external_references` | `accession` |
| `get_literature_references` | `accession` |
| `get_annotation_confidence` | `accession` |
| `export_protein_data` | `accession`, `format` |
| `validate_accession` | `accession` |
| `get_taxonomy_info` | `accession` |

## Read a resource

If your client supports MCP resources, call `resources/templates/list` to see the available templates. Replace the fields in braces with your values and use `resources/read` to retrieve a record.

- `uniprot://protein/{accession}`
- `uniprot://sequence/{accession}`
- `uniprot://search/{query}`

## Parameters for common searches

### 1. search_proteins

Search the UniProt database for proteins by name, keyword, or organism.

**Parameters:**

- `query` (required): Search query (protein name, keyword, or complex search)
- `organism` (optional): Organism name or taxonomy ID to filter results
- `size` (optional): Number of results to return (1-500, default: 25)
- `format` (optional): Output format - json, tsv, fasta, xml (default: json)

**Example:**

```javascript
{
  "query": "insulin",
  "organism": "human",
  "size": 5
}
```

### 2. get_protein_info

Get detailed information for a specific protein by UniProt accession.

**Parameters:**

- `accession` (required): UniProt accession number (e.g., P04637)
- `format` (optional): Output format - json, tsv, fasta, xml (default: json)

**Example:**

```javascript
{
  "accession": "P01308",
  "format": "json"
}
```

### 3. search_by_gene

Search for proteins by gene name or symbol.

**Parameters:**

- `gene` (required): Gene name or symbol (e.g., BRCA1, INS)
- `organism` (optional): Organism name or taxonomy ID to filter results
- `size` (optional): Number of results to return (1-500, default: 25)

**Example:**

```javascript
{
  "gene": "BRCA1",
  "organism": "human"
}
```

### 4. get_protein_sequence

Get the amino acid sequence for a protein.

**Parameters:**

- `accession` (required): UniProt accession number
- `format` (optional): Output format - fasta, json (default: fasta)

**Example:**

```javascript
{
  "accession": "P01308",
  "format": "fasta"
}
```

### 5. get_protein_features

Get functional features and domains for a protein.

**Parameters:**

- `accession` (required): UniProt accession number

**Example:**

```javascript
{
  "accession": "P01308"
}
```

## Examples

### Basic Protein Search

Search for insulin proteins in humans:

```javascript
// Tool call
{
  "tool": "search_proteins",
  "arguments": {
    "query": "insulin",
    "organism": "human",
    "size": 10
  }
}
```

### Get Detailed Protein Information

Retrieve comprehensive information about human insulin:

```javascript
// Tool call
{
  "tool": "get_protein_info",
  "arguments": {
    "accession": "P01308"
  }
}
```

### Gene-based Search

Find proteins associated with the BRCA1 gene:

```javascript
// Tool call
{
  "tool": "search_by_gene",
  "arguments": {
    "gene": "BRCA1",
    "organism": "human"
  }
}
```

### Retrieve Protein Sequence

Get the amino acid sequence for human insulin:

```javascript
// Tool call
{
  "tool": "get_protein_sequence",
  "arguments": {
    "accession": "P01308",
    "format": "fasta"
  }
}
```

### Analyze Protein Features

Get functional domains and features for human insulin:

```javascript
// Tool call
{
  "tool": "get_protein_features",
  "arguments": {
    "accession": "P01308"
  }
}
```

## API integration

This server integrates with the UniProt REST API for programmatic access to protein data. For more information about UniProt:

- **UniProt Website**: https://www.uniprot.org/
- **API Documentation**: https://www.uniprot.org/help/api
- **REST API Guide**: https://www.uniprot.org/help/api_queries

All API requests include:

- **User-Agent**: `UniProt-MCP-Server/1.0.0`
- **Timeout**: 30 seconds
- **Base URL**: `https://rest.uniprot.org` (programmatic access only)

## Error handling

The server includes comprehensive error handling:

- **Input Validation**: All parameters are validated using type guards
- **API Errors**: Network and API errors are caught and returned with descriptive messages
- **Timeout Handling**: Requests timeout after 30 seconds
- **Graceful Degradation**: Partial failures are handled appropriately

## License

MIT License

## About Augmented Nature

This comprehensive UniProt MCP Server is developed by **[Augmented Nature](https://augmentednature.ai)**, a leading innovator in AI-powered bioinformatics and computational biology solutions. Augmented Nature specializes in creating advanced tools that bridge the gap between artificial intelligence and biological research, enabling researchers to unlock deeper insights from biological data.

## Citation
If you use this project in your research or publications, please cite it as follows:

```bibtex
@misc{uniprotmcp2025,
author = {Moudather Chelbi},
title = {UniProt MCP Server},
year = {2025},
howpublished = {https://github.com/Augmented-Nature/Augmented-Nature-UniProt-MCP-Server/},
note = {Accessed: 2025-06-29}
}
```

Name-based searches for homologues and orthologues return candidates. A name match does not establish an evolutionary relationship.
