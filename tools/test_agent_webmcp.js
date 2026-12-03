#!/usr/bin/env node
'use strict';

// End-to-end browser mock: register the real bundle through document.modelContext,
// verify tool discovery, then call the registered evidence-read tool.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');

async function main() {
  const source = fs.readFileSync(path.join(__dirname, '..', 'web', '_cedwyn', 'agent-tools.js'), 'utf8');
  const registered = [];
  const queries = [];
  let clientLoads = 0;
  const record = {
    ev: 'EV-0001', artifact_id: 1, path: '/research/evidence/ev-0001/',
    evidence_grade: 2, independent_origin_id: 'origin-1', aliases_json: '["GHF-E001"]',
    grade_note: 'Judgment recital; primary instrument not independently inspected.',
    title: 'Test evidence entry', record_text: 'Full published entry text.',
    body_chars: 25, truncated: 0, sha: 'test-sha', kind: 'page', mime: 'text/html',
    bytes: 100, year_min: 1955, year_max: 1955, description: 'Description',
    description_status: 'assessed', transcript: '', transcript_status: 'not_assessed',
    interpretation: 'Interpretation kept separate.', interpretation_status: 'assessed',
    source_verification_status: 'reviewed', limitations: 'Primary instrument not inspected.', links_json: '["EV-0002"]'
  };
  const db = {
    query: async (sql, params) => {
      queries.push({ sql, params });
      if (sql.includes('FROM evidence_catalogue ec') && sql.includes('et.body AS record_text')) return [record];
      if (sql.includes('SELECT meaning FROM evidence_grade_scale')) return [{ meaning: 'Record quotes a later judgment.' }];
      return [];
    }
  };
  const window = {};
  const elements = new Map();
  function element(tag) {
    return {
      tagName: String(tag).toUpperCase(), attrs: {}, children: [], id: '',
      setAttribute(k, v) { this.attrs[k] = String(v); },
      getAttribute(k) { return this.attrs[k] || null; },
      appendChild(child) { this.children.push(child); if (child.id) elements.set(child.id, child); return child; },
      textContent: '', hidden: false
    };
  }
  const quietConsole = { warn() {}, error() {}, log() {} };
  const document = {
    readyState: 'complete', title: 'Cedwyn WebMCP smoke test',
    body: element('body'), documentElement: element('html'),
    createElement: element,
    getElementById(id) { return elements.get(id) || null; },
    head: {
      appendChild(script) {
        assert.equal(script.src, '/_cedwyn/cat.js');
        clientLoads++;
        window.Cedwyn = {
          db: () => Promise.resolve(db),
          graphql: () => Promise.resolve({ data: { search: [] } })
        };
        if (typeof script.onload === 'function') script.onload();
        return script;
      }
    },
    modelContext: {
      registerTool: async tool => { registered.push(tool); },
      getTools: async () => registered.map(tool => ({ name: tool.name }))
    }
  };
  window.document = document;
  const location = {
    href: 'https://cedwyn.bucklerfamily.estate/research/evidence/ev-0001/',
    origin: 'https://cedwyn.bucklerfamily.estate',
    pathname: '/research/evidence/ev-0001/'
  };
  vm.runInNewContext(source, {
    window, document, navigator: {}, location, URL, console: quietConsole,
    fetch: async (url) => {
      if (String(url).endsWith('/dartboard/data/dartboard-db.json')) {
        return {
          ok: true,
          headers: { get: () => 'application/json' },
          json: async () => ({
            built: '2026-12-03T15:00:00Z',
            source: { updated: '2026-12-03T15:08:00Z' },
            bodies: [{
              name: 'Network Rail', short: 'Network Rail', type: 'public', group: 'Utilities and transport',
              first: '2026-12-01', last: '2026-12-02', sent: 1, recv: 1,
              ramps: [{ key: 'request', applicable: true }],
              events: [
                { id: 'EV-0001', d: '2026-12-01', t: '2026-12-01T14:27:17Z', dir: 's', ramp: 'request', thread: 'gt-test', s: 'Fresh narrowed railway land plans request', refs: ['FOI202603143'] },
                { id: 'EV-0002', d: '2026-12-02', t: '2026-12-02T13:11:30Z', dir: 'r', ramp: 'request', thread: 'gt-test', s: 'Network Rail acknowledgement for railway plans', refs: ['FOI202603143'] }
              ]
            }]
          })
        };
      }
      if (String(url).endsWith('/nomenclature/lexicon.json')) {
        return {
          ok: true,
          headers: { get: () => 'application/json' },
          json: async () => ({
            version: '1.2.2',
            generated: '2026-11-03',
            concepts: [{
              id: 'llandough',
              name: 'Llandough (near Penarth)',
              kind: 'place',
              summary: 'Parish and locality beside Penarth and Cardiff.',
              search_forms: ['Llandough-juxta-Barry', 'Llandough juxta Barry'],
              variants: [{
                term: 'Llandough juxta Barry',
                source: '1831 Census index',
                date: '1831',
                status: 'secondary',
                note: 'Parish-level locator, not proof of the farmhouse name.'
              }],
              not_same: [{ term: 'Llandough near Cowbridge', why: 'Separate possible match.' }]
            }]
          })
        };
      }
      return { ok: true, headers: { get: () => 'text/plain' }, text: async () => '' };
    },
    setTimeout, clearTimeout
  }, { filename: 'agent-tools.js' });
  await new Promise(resolve => setTimeout(resolve, 0));

  const status = window.__cedwynWebMCP;
  assert.equal(status.api, 'document.modelContext');
  assert.equal(status.verified, true);
  assert.equal(status.registered, true);
  assert.equal(registered.length, 19, 'all nineteen tools must register');
  const contributionTool = registered.find(item => item.name === 'submit_agent_contribution');
  assert.ok(contributionTool.inputSchema.properties.catalogue_links, 'agent contribution form exposes proposed catalogue links');
  for (const name of [
    'get_cedwyn_flow_watch_health',
    'get_cedwyn_flow_watch_events',
    'get_cedwyn_flow_watch_contract'
  ]) {
    assert.ok(registered.some(tool => tool.name === name), name + ' must be registered');
  }
  assert.equal(clientLoads, 0, 'catalogue client must load only when called');

  const nomenclatureTool = registered.find(item => item.name === 'search_cedwyn_nomenclature');
  assert.ok(nomenclatureTool, 'nomenclature search tool should be registered');
  const nomenclatureResult = await nomenclatureTool.execute({ q: 'Llandough-juxta-Barry' }, {});
  assert.equal(nomenclatureResult.results.length, 1);
  assert.equal(nomenclatureResult.results[0].id, 'llandough');
  assert.equal(nomenclatureResult.results[0].variant_matches[0].status, 'secondary');
  assert.match(nomenclatureResult.results[0].caution, /not proof of property identity/i);
  assert.equal(nomenclatureResult.results[0].not_same[0].term, 'Llandough near Cowbridge');

  const dartboardSearch = registered.find(item => item.name === 'search_dartboard_correspondence');
  assert.ok(dartboardSearch, 'Dartboard correspondence search tool should be registered');
  const dartboardHits = await dartboardSearch.execute({ q: 'FOI202603143' }, {});
  assert.equal(dartboardHits.count, 2);
  assert.equal(dartboardHits.results[0].institution, 'Network Rail');
  assert.equal(dartboardHits.results[0].direction, 'received');

  const institutionTool = registered.find(item => item.name === 'get_dartboard_institution');
  assert.ok(institutionTool, 'Dartboard institution timeline tool should be registered');
  const institutionResult = await institutionTool.execute({ name: 'Network Rail' }, {});
  assert.equal(institutionResult.found, true);
  assert.equal(institutionResult.events.length, 2);
  assert.equal(institutionResult.events[1].emailId, 'EV-0002');

  const tool = registered.find(item => item.name === 'get_central_evidence_record');
  assert.ok(tool, 'central evidence read tool should be registered');
  const result = await tool.execute({ key: 'EV-0001' }, {});
  assert.equal(result.found, true);
  assert.equal(result.record.ev, 'EV-0001');
  assert.equal(result.record.sourcePageText, 'Full published entry text.');
  assert.equal(result.record.assessment.interpretation, 'Interpretation kept separate.');
  assert.deepEqual(Array.from(result.record.assessment.links), ['EV-0002']);
  assert.equal(clientLoads, 1, 'registered tool should lazy-load the catalogue client');
  assert.ok(queries.length >= 5, 'registered tool must issue central database queries');
  console.log('WebMCP smoke test passed: 19 registered and verified, including Dartboard search and institution timeline tools.');
}
main().catch(err => { console.error(err); process.exitCode = 1; });
