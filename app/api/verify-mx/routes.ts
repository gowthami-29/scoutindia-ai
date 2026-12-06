import { NextResponse } from "next/server";
import dns from "dns/promises";

export async function POST(req: Request) {
  try {
    const { domain } = await req.json();
    if (!domain || typeof domain !== "string") {
      return NextResponse.json(
        { valid: false, provider: "Unknown", confidence: 35, records: [] },
        { status: 400 }
      );
    }

    const cleanDomain = domain
      .replace(/^https?:\/\//, "")
      .replace(/\/.*$/, "")
      .trim();
    const mxRecords = await dns.resolveMx(cleanDomain);
    const sorted = mxRecords
      .sort((a, b) => a.priority - b.priority)
      .map((r) => r.exchange);
    const primary = (sorted[0] || "").toLowerCase();

    let provider = "Custom Mail Server";
    if (primary.includes("google") || primary.includes("aspmx")) {
      provider = "Google Workspace";
    } else if (primary.includes("outlook") || primary.includes("protection.outlook")) {
      provider = "Microsoft 365";
    } else if (primary.includes("zoho")) {
      provider = "Zoho Mail";
    } else if (primary.includes("titan") || primary.includes("amazonaws")) {
      provider = "AWS / Titan Mail";
    }

    return NextResponse.json({
      valid: sorted.length > 0,
      provider,
      confidence: sorted.length > 0 ? 94 : 40,
      records: sorted.slice(0, 2),
    });
  } catch {
    return NextResponse.json({
      valid: false,
      provider: "Unreachable / No MX",
      confidence: 35,
      records: [],
    });
  }
}