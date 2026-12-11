import { hotelTeaserHtml, type HotelTeaserHtmlKey } from '@/lib/hotel-teaser-html.generated';

export function hotelTeaserResponse(html: string, status = 200, includeBody = true): Response {
  return new Response(includeBody ? html : null, {
    status,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': status === 200 ? 'public, max-age=0, must-revalidate' : 'no-store',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

export function serveHotelTeaser(key: HotelTeaserHtmlKey, status = 200, includeBody = true): Response {
  return hotelTeaserResponse(hotelTeaserHtml[key], status, includeBody);
}
