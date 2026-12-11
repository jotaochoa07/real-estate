import { postLead } from '../../../lib/leads.ts';

export const dynamic = 'force-dynamic';
export const fetchCache = 'force-no-store';
export const runtime = 'nodejs';

export function POST(request: Request) {
  return postLead(request);
}
