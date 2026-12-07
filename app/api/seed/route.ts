import { NextResponse } from "next/server";
import startupsData from "@/data/startups.json";
import { supabase } from "@/lib/supabase";

export async function POST() {
  try {
    if (!supabase) {
      return NextResponse.json(
        { success: false, error: "Supabase client not configured" },
        { status: 500 }
      );
    }

    const rows = startupsData.map((s) => ({
      id: s.id,
      founder_name: s.founderName,
      role: s.role,
      company: s.company,
      domain: s.domain,
      website: s.website || "",
      sector: s.sector,
      stage: s.stage,
      location: s.location,
      alma_mater: s.almaMater || [],
      past_companies: s.pastCompanies || [],
      tags: s.tags || [],
      bio: s.bio || "",
      hook: s.hook || "",
      email_pattern: s.emailPattern || "first@domain.com",
    }));

    const { error } = await supabase
      .from("startups")
      .upsert(rows, { onConflict: "id" });

    if (error) {
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      seededCount: rows.length,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to seed startups" },
      { status: 500 }
    );
  }
}