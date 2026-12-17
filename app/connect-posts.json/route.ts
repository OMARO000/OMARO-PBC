// Posts OMARO marks "Also show on omaro.org" arrive as content/connect.json (doc request 5).
// Read once at build time; a missing or broken file serves an empty list, so Connect keeps its other posts.
import { readFileSync } from "node:fs";
import { join } from "node:path";

export const dynamic = "force-static";

export function GET() {
  let posts: unknown = [];
  try {
    posts = JSON.parse(readFileSync(join(process.cwd(), "content", "connect.json"), "utf8")).posts;
  } catch {}
  return Response.json({ posts: Array.isArray(posts) ? posts : [] });
}
