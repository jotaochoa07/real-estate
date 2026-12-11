import { serveHotelTeaser } from '@/lib/hotel-teaser-response';

export const dynamic = 'force-static';

export function GET() {
  return serveHotelTeaser('zenEs');
}

export function HEAD() {
  return serveHotelTeaser('zenEs', 200, false);
}
