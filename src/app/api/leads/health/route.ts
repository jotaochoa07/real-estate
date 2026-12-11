import { getLeadHealth } from '../../../../lib/leads.ts';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const runtime = 'nodejs';

export function GET(request: Request) {
  return getLeadHealth(request);
}
