import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";
import fallbackStartups from "@/data/startups.json";

export async function GET() {
  if (!supabase) {
    return NextResponse.json({ source: "local-json", startups: fallbackStartups });
  }

  const { data, error } = await supabase.from("startups").select("*");
  if (error || !data || data.length === 0) {
    return NextResponse.json({ source: "local-json", startups: fallbackStartups });
  }

  const mapped = data.map((row) => ({
    id: row.id,
    founderName: row.founder_name,
    role: row.role,
    company: row.company,
    domain: row.domain,
    website: row.website,
    sector: row.sector,
    stage: row.stage,
    location: row.location,
    almaMater: row.alma_mater || [],
    pastCompanies: row.past_companies || [],
    tags: row.tags || [],
    bio: row.bio,
    hook: row.hook,
    emailPattern: row.email_pattern,
  }));

  return NextResponse.json({ source: "postgres", startups: mapped });
}