import { serveHotelTeaser } from '@/lib/hotel-teaser-response';

export const dynamic = 'force-static';

export function GET() {
  return serveHotelTeaser('amarteEn');
}

export function HEAD() {
  return serveHotelTeaser('amarteEn', 200, false);
}
