import { NextResponse } from "next/server";
import { StartupFounder } from "@/lib/engine";

const INDIAN_CITIES = [
  "bengaluru", "bangalore", "hyderabad", "mumbai",
  "delhi", "ncr", "pune", "chennai", "india"
];

export async function GET() {
  try {
    const res = await fetch(
      "https://hn.algolia.com/api/v1/search_by_date?query=Show%20HN%20India%20OR%20Bengaluru%20OR%20Hyderabad&tags=story&hitsPerPage=15",
      { next: { revalidate: 3600 } }
    );

    if (!res.ok) {
      return NextResponse.json({ startups: [] });
    }

    const data = await res.json();
    const hits = Array.isArray(data.hits) ? data.hits : [];

    const liveStartups: StartupFounder[] = hits
      .filter((h: any) => h.url && h.title)
      .slice(0, 8)
      .map((h: any, idx: number) => {
        let domain = "startup.in";
        let website = h.url;
        try {
          const parsed = new URL(h.url);
          domain = parsed.hostname.replace(/^www\./, "");
          website = `${parsed.protocol}//${parsed.hostname}`;
        } catch {}

        const cleanTitle = String(h.title)
          .replace(/^Show HN:\s*/i, "")
          .replace(/^Launch HN:\s*/i, "")
          .trim();
        const companyName = cleanTitle.split(/[-–:|]/)[0].trim().slice(0, 32) || domain;
        const authorHandle = String(h.author || "Founder");
        const detectedCity =
          INDIAN_CITIES.find((c) => cleanTitle.toLowerCase().includes(c)) || "Bengaluru";
        const formattedCity =
          detectedCity.charAt(0).toUpperCase() + detectedCity.slice(1);

        return {
          id: `live-hn-${h.objectID || idx}`,
          founderName: `${authorHandle} (HN Founder)`,
          role: "Founder & Builder",
          company: companyName,
          domain,
          website,
          sector: cleanTitle.toLowerCase().includes("ai") ? "AI / Developer Tools" : "SaaS / Tech",
          stage: "Early / Live Launch",
          location: formattedCity === "India" ? "Bengaluru" : formattedCity,
          almaMater: ["Hacker News Community"],
          pastCompanies: [],
          tags: ["AI Agents", "Full-Stack", "Python", "TypeScript", "Next.js"],
          bio: cleanTitle,
          hook: `Saw your recent launch "${cleanTitle}" on Hacker News—really impressed by the product execution.`,
          emailPattern: `first@${domain}`,
        };
      });

    return NextResponse.json({ startups: liveStartups });
  } catch {
    return NextResponse.json({ startups: [] });
  }
}