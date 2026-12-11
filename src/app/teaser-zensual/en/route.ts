import { serveHotelTeaser } from '@/lib/hotel-teaser-response';

export const dynamic = 'force-static';

export function GET() {
  return serveHotelTeaser('zenEn');
}

export function HEAD() {
  return serveHotelTeaser('zenEn', 200, false);
}
