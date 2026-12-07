import { searchItems } from "@/data/search";

export const dynamic = "force-static";

export function GET() {
  return Response.json(searchItems("bn"));
}
