# Great House Farm Q&A

The dashboard is served as part of the main Buckler Family Estate website at:

**https://bucklerfamily.estate/qa/**

It is a path on the root domain, not a separate subdomain deployment.

## Data and provenance

- `data/kb.json`: base knowledge-base snapshot generated 19 October 2026.
- `data/qa-addenda.json`: separately maintained correspondence supplement dated 3 December 2026.
- The release merges supplement updates by stable record ID and appends additional questions. The visible source dates are retained.
- Private email sources are explicitly labelled as private correspondence and are not represented as public catalogue citations.
- The supplement is not a live Gmail synchronisation.

## Agent-readable endpoints

- `/qa/api/qa.json` — merged question register
- `/qa/api/ask?q=...` — keyword search
- `/qa/api/mcp` — WebMCP tool catalogue and calls
- `/qa/api/graphql` — lightweight GraphQL-style JSON operations

The dashboard uses charts and gauges for the overview and opens each selected record in a detail modal.
