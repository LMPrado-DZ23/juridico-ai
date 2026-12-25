import { isIndexablePublicRoute } from "./public-route";

export function applyRobotsHeader(request: Request, response: Response): Response {
  if (isIndexablePublicRoute(new URL(request.url).pathname) && response.status < 400) {
    return response;
  }
  const headers = new Headers(response.headers);
  headers.set("X-Robots-Tag", "noindex, nofollow");
  headers.set("Cache-Control", "no-store, private");
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers,
  });
}
