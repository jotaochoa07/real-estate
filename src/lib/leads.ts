/**
 * Server-only dossier lead capture for the hotel teasers.
 * Uses SUPABASE_URL and SUPABASE_SECRET_KEY. Never NEXT_PUBLIC_, and never log those values.
 * Add a future property such as `ricaurte` to LEAD_PROPERTIES when its form should store leads.
 */

import { createHash } from 'node:crypto';

/** Dossier properties that can store leads. */
export const LEAD_PROPERTIES = ['amarte', 'zensual'] as const;

export type LeadProperty = (typeof LEAD_PROPERTIES)[number];

export const LEAD_POST_LIMIT = 8;
export const LEAD_POST_WINDOW_MS = 10 * 60 * 1000;
export const LEAD_HEALTH_LIMIT = 30;
export const LEAD_HEALTH_WINDOW_MS = 60 * 60 * 1000;
export const LEAD_MIN_SUBMIT_MS = 1_500;
export const LEAD_MAX_SUBMIT_AGE_MS = 7 * 24 * 60 * 60 * 1000;

const MAX_BODY_BYTES = 20_000;
const LOCALES = ['es', 'en'] as const;
const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'] as const;
const EXTRA_FIELDS = [
  ['company', 'company', 160],
  ['intended-use', 'intended_use', 80],
  ['investment-range', 'investment_range', 120],
  ['timeframe', 'timeframe', 80],
  ['asset-interest', 'asset_interest', 120],
] as const;

const NAME_PATTERN = /^[\p{L}\p{M}][\p{L}\p{M} .'-]{1,119}$/u;
const EMAIL_PATTERN = /^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const NO_STORE_HEADERS = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
} as const;

type LeadLocale = (typeof LOCALES)[number];

type LeadRow = {
  property: LeadProperty;
  locale: LeadLocale;
  name: string;
  email: string | null;
  phone: string | null;
  country: string | null;
  investor_profile: string | null;
  consent: true;
  consent_at: string;
  source_path: string | null;
  utm: Record<string, string>;
  extra: Record<string, string | boolean>;
  user_agent: string | null;
};

type Bucket = { count: number; resetAt: number };

const buckets = new Map<string, Bucket>();

export function resetLeadRateLimitsForTests(): void {
  buckets.clear();
}

function json(body: Record<string, unknown>, status: number): Response {
  return Response.json(body, { status, headers: NO_STORE_HEADERS });
}

function allowRequest(scope: string, address: string, limit: number, windowMs: number, now: number): boolean {
  if (buckets.size > 2_000) {
    for (const [key, bucket] of buckets) {
      if (now >= bucket.resetAt) buckets.delete(key);
    }
  }
  const key = createHash('sha256').update(`${scope}\n${address}`).digest('hex');
  const current = buckets.get(key);
  if (!current || now >= current.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return true;
  }
  if (current.count >= limit) return false;
  current.count += 1;
  return true;
}

function clientAddress(request: Request): string {
  const forwarded = request.headers.get('x-forwarded-for');
  const firstHop = forwarded?.split(',')[0]?.trim();
  const address = firstHop || request.headers.get('x-real-ip')?.trim() || 'local';
  return address.slice(0, 128);
}

function readSupabaseConfig(): { url: string; secretKey: string } | null {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const secretKey = process.env.SUPABASE_SECRET_KEY?.trim();
  if (!rawUrl || !secretKey) return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return null;
    return { url: parsed.origin, secretKey };
  } catch {
    return null;
  }
}

function supabaseHeaders(secretKey: string): HeadersInit {
  return {
    apikey: secretKey,
    Authorization: `Bearer ${secretKey}`,
    Accept: 'application/json',
  };
}

function isLeadProperty(value: string): value is LeadProperty {
  return (LEAD_PROPERTIES as readonly string[]).includes(value);
}

function readField(value: unknown, max: number): { ok: true; value: string | null } | { ok: false } {
  if (value === undefined || value === null) return { ok: true, value: null };
  if (typeof value !== 'string') return { ok: false };
  const cleaned = value.replace(/[\u0000-\u001F\u007F]/g, '').trim();
  if (!cleaned) return { ok: true, value: null };
  if (cleaned.length > max) return { ok: false };
  return { ok: true, value: cleaned };
}

function isPhone(value: string): boolean {
  if (!/^\+?[0-9][0-9().\-\s]{5,38}$/.test(value)) return false;
  const digits = value.replace(/\D/g, '').length;
  return digits >= 7 && digits <= 15;
}

function hasConsent(value: unknown): boolean {
  return value === true || value === 'true';
}

function isHoneypotTripped(value: unknown): boolean {
  if (value === undefined || value === null) return false;
  if (typeof value !== 'string') return true;
  return value.trim() !== '';
}

function submittedTooFast(value: unknown, now: number): boolean {
  const started = typeof value === 'number'
    ? value
    : typeof value === 'string' && /^\d{12,13}$/.test(value)
      ? Number(value)
      : Number.NaN;
  if (!Number.isSafeInteger(started)) return true;
  const elapsed = now - started;
  return elapsed < LEAD_MIN_SUBMIT_MS || elapsed > LEAD_MAX_SUBMIT_AGE_MS;
}

function readUserAgent(request: Request): string | null {
  const raw = request.headers.get('user-agent');
  if (!raw) return null;
  const cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, 300);
  return cleaned || null;
}

function parseLead(input: Record<string, unknown>, request: Request, now: number): { ok: true; row: LeadRow } | { ok: false } {
  if (typeof input.property !== 'string' || !isLeadProperty(input.property.trim().toLowerCase())) return { ok: false };
  const property = input.property.trim().toLowerCase() as LeadProperty;

  let locale: LeadLocale = 'es';
  if (!(input.locale === undefined || input.locale === null || input.locale === '')) {
    if (typeof input.locale !== 'string') return { ok: false };
    const normalized = input.locale.trim().toLowerCase();
    if (normalized !== 'es' && normalized !== 'en') return { ok: false };
    locale = normalized;
  }

  const name = readField(input.name, 120);
  if (!name.ok || !name.value || !NAME_PATTERN.test(name.value)) return { ok: false };

  const email = readField(input.email, 254);
  if (!email.ok) return { ok: false };
  const emailValue = email.value?.toLowerCase() ?? null;
  if (emailValue && !EMAIL_PATTERN.test(emailValue)) return { ok: false };

  const phone = readField(input.phone, 40);
  if (!phone.ok) return { ok: false };
  if (phone.value && !isPhone(phone.value)) return { ok: false };
  if (!emailValue && !phone.value) return { ok: false };

  const country = readField(input['city-country'], 120);
  if (!country.ok) return { ok: false };

  const investorProfile = readField(input['investor-type'], 120);
  if (!investorProfile.ok) return { ok: false };

  const sourcePath = readField(input.page, 240);
  if (!sourcePath.ok) return { ok: false };
  if (sourcePath.value && !/^\/(?!\/)[A-Za-z0-9/._~-]{0,239}$/.test(sourcePath.value)) return { ok: false };

  const utm: Record<string, string> = {};
  for (const key of UTM_KEYS) {
    const read = readField(input[key], 120);
    if (!read.ok) return { ok: false };
    if (read.value) utm[key] = read.value;
  }

  const extra: Record<string, string | boolean> = {
    accuracy_confirmed: input.confidentiality === true || input.confidentiality === 'true' || input.confidentiality === 'on',
  };
  for (const [source, target, max] of EXTRA_FIELDS) {
    const read = readField(input[source], max);
    if (!read.ok) return { ok: false };
    if (read.value) extra[target] = read.value;
  }

  return {
    ok: true,
    row: {
      property,
      locale,
      name: name.value,
      email: emailValue,
      phone: phone.value,
      country: country.value,
      investor_profile: investorProfile.value,
      consent: true,
      consent_at: new Date(now).toISOString(),
      source_path: sourcePath.value,
      utm,
      extra,
      user_agent: readUserAgent(request),
    },
  };
}

async function readLimitedText(request: Request, max: number): Promise<string | null> {
  const declared = request.headers.get('content-length');
  if (declared !== null && (!/^\d+$/.test(declared) || Number(declared) > max)) return null;
  if (!request.body) return '';
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let total = 0;
  let text = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      total += value.byteLength;
      if (total > max) {
        await reader.cancel().catch(() => undefined);
        return null;
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  } catch {
    return null;
  }
}

async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  const contentType = request.headers.get('content-type') ?? '';
  if (!/^application\/json(?:;|$)/i.test(contentType)) return null;
  const raw = await readLimitedText(request, MAX_BODY_BYTES);
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    if (typeof value !== 'object' || value === null || Array.isArray(value)) return null;
    return value as Record<string, unknown>;
  } catch {
    return null;
  }
}

async function insertLead(row: LeadRow, config: { url: string; secretKey: string }): Promise<boolean> {
  try {
    const response = await fetch(new URL('/rest/v1/leads', config.url), {
      method: 'POST',
      cache: 'no-store',
      headers: {
        ...supabaseHeaders(config.secretKey),
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify(row),
      signal: AbortSignal.timeout(8_000),
    });
    await response.body?.cancel().catch(() => undefined);
    if (!response.ok) {
      console.error(`lead insert failed (${response.status})`);
      return false;
    }
    return true;
  } catch {
    console.error('lead insert failed');
    return false;
  }
}

export async function postLead(request: Request): Promise<Response> {
  const now = Date.now();
  if (!allowRequest('post', clientAddress(request), LEAD_POST_LIMIT, LEAD_POST_WINDOW_MS, now)) {
    return json({ ok: false, error: 'rate_limit' }, 429);
  }

  const input = await readJsonObject(request);
  if (!input) return json({ ok: false, error: 'validation' }, 400);
  if (isHoneypotTripped(input.hp_field) || submittedTooFast(input.started_at, now)) {
    return json({ ok: false, error: 'spam' }, 400);
  }
  if (!hasConsent(input.consent)) return json({ ok: false, error: 'consent' }, 400);

  const parsed = parseLead(input, request, now);
  if (!parsed.ok) return json({ ok: false, error: 'validation' }, 400);

  const config = readSupabaseConfig();
  if (!config) return json({ ok: false, error: 'unavailable' }, 503);

  const inserted = await insertLead(parsed.row, config);
  if (!inserted) return json({ ok: false, error: 'unavailable' }, 502);
  return json({ ok: true }, 200);
}

export async function getLeadHealth(request: Request): Promise<Response> {
  const now = Date.now();
  if (!allowRequest('health', clientAddress(request), LEAD_HEALTH_LIMIT, LEAD_HEALTH_WINDOW_MS, now)) {
    return json({ ok: false }, 429);
  }

  const config = readSupabaseConfig();
  if (!config) return json({ ok: false }, 503);

  const endpoint = new URL('/rest/v1/leads', config.url);
  endpoint.searchParams.set('select', 'id');
  endpoint.searchParams.set('limit', '1');

  try {
    const response = await fetch(endpoint, {
      method: 'GET',
      cache: 'no-store',
      headers: supabaseHeaders(config.secretKey),
      signal: AbortSignal.timeout(8_000),
    });
    await response.body?.cancel().catch(() => undefined);
    if (!response.ok) {
      console.error(`lead health check failed (${response.status})`);
      return json({ ok: false }, 503);
    }
    return json({ ok: true }, 200);
  } catch {
    console.error('lead health check failed');
    return json({ ok: false }, 503);
  }
}
