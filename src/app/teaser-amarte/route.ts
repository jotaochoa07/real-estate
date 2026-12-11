import { serveHotelTeaser } from '@/lib/hotel-teaser-response';

export const dynamic = 'force-static';

export function GET() {
  return serveHotelTeaser('amarteEs');
}

export function HEAD() {
  return serveHotelTeaser('amarteEs', 200, false);
}
