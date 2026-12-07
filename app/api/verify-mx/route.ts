import { NextResponse } from "next/server";
import dns from "dns/promises";

export async function POST(req: Request) {
  try {
    const { domain } = await req.json();
    if (!domain) {
      return NextResponse.json({ valid: false, records: [] });
    }

    const cleanDomain = domain
      .replace(/^https?:\/\//i, "")
      .replace(/^www\./i, "")
      .split("/")[0]
      .trim();

    const mxRecords = await dns.resolveMx(cleanDomain);
    const sorted = mxRecords
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange);

    return NextResponse.json({
      valid: sorted.length > 0,
      records: sorted,
    });
  } catch {
    return NextResponse.json({ valid: false, records: [] });
  }
}
