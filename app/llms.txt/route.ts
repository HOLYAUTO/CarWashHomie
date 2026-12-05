import { llmsLines } from "@/lib/llms";

/* /llms.txt — see lib/llms.ts. */

export const revalidate = 3600;

export async function GET() {
  return new Response((await llmsLines()).join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
