import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { afterEach, beforeEach, describe, test } from 'node:test';
import { GET } from '../src/app/api/leads/health/route.ts';
import { POST } from '../src/app/api/leads/route.ts';
import {
  LEAD_HEALTH_LIMIT,
  LEAD_POST_LIMIT,
  LEAD_PROPERTIES,
  resetLeadRateLimitsForTests,
} from '../src/lib/leads.ts';

const FAKE_URL = 'https://example.supabase.co';
const FAKE_KEY = 'test-secret-value';
const originalFetch = globalThis.fetch;
const originalUrl = process.env.SUPABASE_URL;
const originalKey = process.env.SUPABASE_SECRET_KEY;

type FetchCall = { url: string; init: RequestInit | undefined };

describe('dossier lead routes', { concurrency: false }, () => {
  let calls: FetchCall[];
  let sequence = 20;

  beforeEach(() => {
    resetLeadRateLimitsForTests();
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SECRET_KEY;
    calls = [];
    globalThis.fetch = originalFetch;
  });

  afterEach(() => {
    if (originalUrl === undefined) delete process.env.SUPABASE_URL;
    else process.env.SUPABASE_URL = originalUrl;
    if (originalKey === undefined) delete process.env.SUPABASE_SECRET_KEY;
    else process.env.SUPABASE_SECRET_KEY = originalKey;
    globalThis.fetch = originalFetch;
  });

  function nextIp(): string {
    sequence += 1;
    return `203.0.113.${sequence}`;
  }

  function leadBody(overrides: Record<string, unknown> = {}) {
    return {
      property: 'amarte',
      locale: 'es',
      name: 'Ana Pérez',
      email: 'ana@example.com',
      phone: '+57 312 000 0000',
      'city-country': 'Bogotá, Colombia',
      'investor-type': 'Fondo',
      company: 'Andes Capital',
      'intended-use': 'Operar',
      'investment-range': 'USD 4M',
      timeframe: '1 a 3 meses',
      'asset-interest': 'Hotel Amarte',
      page: '/teaser-amarte',
      utm_source: 'ig',
      utm_medium: 'cpc',
      utm_campaign: 'amarte',
      utm_term: '',
      utm_content: '',
      consent: true,
      confidentiality: 'on',
      hp_field: '',
      started_at: Date.now() - 10_000,
      ...overrides,
    };
  }

  function post(body: unknown, ip = nextIp(), extraHeaders: Record<string, string> = {}) {
    const raw = typeof body === 'string' ? body : JSON.stringify(body);
    return POST(new Request('https://realestate.smarthunter.co/api/leads', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'user-agent': 'test-agent',
        'x-forwarded-for': ip,
        ...extraHeaders,
      },
      body: raw,
    }));
  }

  function health(ip = nextIp()) {
    return GET(new Request('https://realestate.smarthunter.co/api/leads/health', {
      headers: { 'x-forwarded-for': ip },
    }));
  }

  function useSupabase() {
    process.env.SUPABASE_URL = FAKE_URL;
    process.env.SUPABASE_SECRET_KEY = FAKE_KEY;
  }

  function mockFetch(status: number, responseBody = '') {
    globalThis.fetch = (async (input: RequestInfo | URL, init?: RequestInit) => {
      calls.push({ url: String(input), init });
      return new Response(responseBody, { status });
    }) as typeof fetch;
  }

  test('property allowlist is amarte and zensual so ricaurte can be added later', () => {
    assert.deepEqual(LEAD_PROPERTIES, ['amarte', 'zensual']);
  });

  test('rejects an unknown property, a bad email, a short name, and a lead with no contact', async () => {
    mockFetch(201);
    useSupabase();
    const cases = [
      leadBody({ property: 'ricaurte' }),
      leadBody({ email: 'not-an-email' }),
      leadBody({ name: 'A' }),
      leadBody({ name: 'Ana 2' }),
      leadBody({ email: '', phone: '' }),
      leadBody({ locale: 'fr' }),
      leadBody({ name: 'A'.repeat(121) }),
    ];
    for (const body of cases) {
      const response = await post(body);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { ok: false, error: 'validation' });
    }
    assert.equal(calls.length, 0);
  });

  test('accepts property and locale case-insensitively and stores email or phone alone', async () => {
    mockFetch(201);
    useSupabase();
    const emailOnly = await post(leadBody({ property: 'Zensual', locale: 'EN', phone: '' }));
    assert.equal(emailOnly.status, 200);
    const phoneOnly = await post(leadBody({ email: '   ' }));
    assert.equal(phoneOnly.status, 200);
    const rows = calls.map((call) => JSON.parse(String(call.init?.body)));
    assert.equal(rows[0].property, 'zensual');
    assert.equal(rows[0].locale, 'en');
    assert.equal(rows[0].email, 'ana@example.com');
    assert.equal(rows[0].phone, null);
    assert.equal(rows[1].email, null);
    assert.equal(rows[1].phone, '+57 312 000 0000');
  });

  test('rejects missing or false consent and does not insert', async () => {
    mockFetch(201);
    useSupabase();
    for (const consent of [false, 'false', undefined, 'on', 1]) {
      const response = await post(leadBody({ consent }));
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { ok: false, error: 'consent' });
    }
    const accepted = await post(leadBody({ consent: 'true' }));
    assert.equal(accepted.status, 200);
    assert.equal(calls.length, 1);
  });

  test('rejects a filled honeypot, a fast submit, and a stale timestamp without inserting', async () => {
    mockFetch(201);
    useSupabase();
    const cases = [
      leadBody({ hp_field: 'https://spam.example' }),
      leadBody({ started_at: Date.now() }),
      leadBody({ started_at: Date.now() - 8 * 24 * 60 * 60 * 1000 }),
      leadBody({ started_at: '' }),
    ];
    for (const body of cases) {
      const response = await post(body);
      assert.equal(response.status, 400);
      assert.deepEqual(await response.json(), { ok: false, error: 'spam' });
    }
    assert.equal(calls.length, 0);
  });

  test('returns 503 when Supabase env is missing and does not call fetch', async () => {
    mockFetch(201);
    const response = await post(leadBody());
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false, error: 'unavailable' });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls.length, 0);
    assert.equal(JSON.stringify(await post(leadBody()).then((item) => item.json())).includes(FAKE_KEY), false);
  });

  test('inserts a valid lead and does not echo secrets or spam fields', async () => {
    mockFetch(201);
    useSupabase();
    const before = Date.now();
    const response = await post(leadBody());
    const after = Date.now();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { ok: true });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls.length, 1);

    const headers = new Headers(calls[0].init?.headers);
    assert.equal(calls[0].url, `${FAKE_URL}/rest/v1/leads`);
    assert.equal(calls[0].url.includes(FAKE_KEY), false);
    assert.equal(headers.get('apikey'), FAKE_KEY);
    assert.equal(headers.get('authorization'), `Bearer ${FAKE_KEY}`);
    assert.equal(headers.get('prefer'), 'return=minimal');
    assert.equal(calls[0].init?.cache, 'no-store');

    const row = JSON.parse(String(calls[0].init?.body));
    assert.equal(JSON.stringify(row).includes(FAKE_KEY), false);
    assert.equal('hp_field' in row, false);
    assert.equal('started_at' in row, false);
    assert.equal('message' in row, false);
    assert.equal('ip' in row, false);
    assert.equal(row.property, 'amarte');
    assert.equal(row.locale, 'es');
    assert.equal(row.name, 'Ana Pérez');
    assert.equal(row.email, 'ana@example.com');
    assert.equal(row.phone, '+57 312 000 0000');
    assert.equal(row.country, 'Bogotá, Colombia');
    assert.equal(row.investor_profile, 'Fondo');
    assert.equal(row.consent, true);
    assert.equal(row.source_path, '/teaser-amarte');
    assert.equal(row.user_agent, 'test-agent');
    assert.deepEqual(row.utm, { utm_source: 'ig', utm_medium: 'cpc', utm_campaign: 'amarte' });
    assert.deepEqual(row.extra, {
      accuracy_confirmed: true,
      company: 'Andes Capital',
      intended_use: 'Operar',
      investment_range: 'USD 4M',
      timeframe: '1 a 3 meses',
      asset_interest: 'Hotel Amarte',
    });
    const consentAt = Date.parse(row.consent_at);
    assert.ok(consentAt >= before && consentAt <= after);
  });

  test('hides upstream failures and does not log the secret', async () => {
    const logged: unknown[][] = [];
    const originalError = console.error;
    console.error = (...args: unknown[]) => {
      logged.push(args);
    };
    mockFetch(500, 'upstream row and test-secret-value');
    useSupabase();
    try {
      const response = await post(leadBody());
      assert.equal(response.status, 502);
      const text = await response.text();
      assert.equal(text.includes('upstream row'), false);
      assert.equal(text.includes(FAKE_KEY), false);
      assert.equal(JSON.stringify(logged).includes(FAKE_KEY), false);
      assert.match(JSON.stringify(logged), /lead insert failed \(500\)/);
    } finally {
      console.error = originalError;
    }
  });

  test('rate limits repeated posts from the same address', async () => {
    mockFetch(201);
    useSupabase();
    const ip = '198.51.100.20';
    for (let index = 0; index < LEAD_POST_LIMIT; index += 1) {
      assert.equal((await post(leadBody(), ip)).status, 200);
    }
    const blocked = await post(leadBody(), ip);
    assert.equal(blocked.status, 429);
    assert.deepEqual(await blocked.json(), { ok: false, error: 'rate_limit' });
    assert.equal(calls.length, LEAD_POST_LIMIT);
  });

  test('health check returns 503 without env and does not call fetch', async () => {
    mockFetch(200, JSON.stringify([{ id: 'row-should-not-leak' }]));
    const response = await health();
    assert.equal(response.status, 503);
    assert.deepEqual(await response.json(), { ok: false });
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls.length, 0);
  });

  test('health check reads one id and returns only ok', async () => {
    mockFetch(200, JSON.stringify([{ id: 'row-should-not-leak' }]));
    useSupabase();
    const response = await health();
    const text = await response.text();
    assert.equal(response.status, 200);
    assert.equal(text, '{"ok":true}');
    assert.equal(text.includes('row-should-not-leak'), false);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.equal(calls.length, 1);
    const url = new URL(calls[0].url);
    assert.equal(url.origin, FAKE_URL);
    assert.equal(url.pathname, '/rest/v1/leads');
    assert.equal(url.searchParams.get('select'), 'id');
    assert.equal(url.searchParams.get('limit'), '1');
    assert.equal(calls[0].init?.method, 'GET');
    assert.equal(calls[0].init?.cache, 'no-store');
    const headers = new Headers(calls[0].init?.headers);
    assert.equal(headers.get('apikey'), FAKE_KEY);
    assert.equal(headers.get('authorization'), `Bearer ${FAKE_KEY}`);
    assert.equal(text.includes(FAKE_KEY), false);
  });

  test('health check turns an upstream error into 503 without row data', async () => {
    mockFetch(401, JSON.stringify([{ id: 'hidden' }]));
    useSupabase();
    const response = await health();
    const text = await response.text();
    assert.equal(response.status, 503);
    assert.equal(text, '{"ok":false}');
    assert.equal(text.includes('hidden'), false);
  });

  test('health check rate limits per address', async () => {
    mockFetch(200, '[]');
    useSupabase();
    const ip = '198.51.100.30';
    for (let index = 0; index < LEAD_HEALTH_LIMIT; index += 1) {
      assert.equal((await health(ip)).status, 200);
    }
    const blocked = await health(ip);
    assert.equal(blocked.status, 429);
    assert.equal(await blocked.text(), '{"ok":false}');
    assert.equal(calls.length, LEAD_HEALTH_LIMIT);
  });

  test('Ricaurte pages do not call the lead API', async () => {
    const repoRoot = process.cwd();
    for (const relativePath of [
      'src/app/page.tsx',
      'src/app/casa-ricaurte-1/page.tsx',
      'src/app/casa-ricaurte-2/page.tsx',
      'src/app/layout.tsx',
      'src/app/globals.css',
    ]) {
      const source = await readFile(path.join(repoRoot, relativePath), 'utf8');
      assert.equal(source.includes('/api/leads'), false, relativePath);
      assert.equal(source.includes('SUPABASE'), false, relativePath);
    }
  });
});
