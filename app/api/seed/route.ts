import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import startupsData from "@/data/startups.json";

export async function GET() {
  if (!supabase) {
    return NextResponse.json({ error: "Supabase env vars missing" }, { status: 400 });
  }

  const rows = startupsData.map((s) => ({
    id: s.id,
    founder_name: s.founderName,
    role: s.role,
    company: s.company,
    domain: s.domain,
    website: s.website,
    sector: s.sector,
    stage: s.stage,
    location: s.location,
    alma_mater: s.almaMater,
    past_companies: s.pastCompanies,
    tags: s.tags,
    bio: s.bio,
    hook: s.hook,
    email_pattern: s.emailPattern,
  }));

  const { error } = await supabase.from("startups").upsert(rows, { onConflict: "id" });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ seeded: rows.length, status: "success" });
}