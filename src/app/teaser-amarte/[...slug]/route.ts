import { serveHotelTeaser } from '@/lib/hotel-teaser-response';

export function GET() {
  return serveHotelTeaser('notFound', 404);
}

export function HEAD() {
  return serveHotelTeaser('notFound', 404, false);
}
