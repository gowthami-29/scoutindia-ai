export interface StartupFounder {
  id: string;
  founderName: string;
  role: string;
  company: string;
  domain: string;
  website: string;
  sector: string;
  stage: string;
  location: string;
  almaMater: string[];
  pastCompanies: string[];
  tags: string[];
  bio: string;
  hook: string;
  emailPattern: string;
}

export interface UserProfile {
  name: string;
  email: string;
  schoolName: string;
  weeklyGoal: number;
  excludedCompanies: string[];
  education: string[];
  pastCompanies: string[];
  skills: string[];
  interests: string[];
  highlightProject: string;
  targetRole: string;
}

export interface RankedMatch {
  founder: StartupFounder;
  score: number;
  reasons: string[];
  matchedSkills: string[];
  suggestedEmail: string;
  permutations: string[];
  draftSubject: string;
  draftBody: string;
}

const KNOWN_SKILLS = [
  "Next.js", "React", "TypeScript", "JavaScript", "Python", "Node.js",
  "Express.js", "FastAPI", "Django", "PostgreSQL", "MySQL", "Supabase",
  "Electron", "LLMs", "AI Agents", "Full-Stack", "SQL", "Tailwind", "APIs",
  "Product", "Growth", "Analytics", "Consumer App", "FinTech",
  "D2C", "E-Commerce", "B2B SaaS", "Automation", "Computer Vision",
  "Voice AI", "React Native", "Mobile", "Cloud", "Developer Tools", "HealthTech"
];

const KNOWN_COLLEGES = [
  "IIT Bombay", "IIT Delhi", "IIT Madras", "IIT Kharagpur", "IIT Kanpur",
  "IIT Roorkee", "NIT Warangal", "NIT Trichy", "NIT Silchar",
  "BITS Pilani", "IIIT Hyderabad", "Manipal", "NMIMS", "VIT", "SRM",
  "JNTU", "JNTUA Kalikiri", "Osmania University", "Masai School"
];

export function extractProfileFromText(
  rawText: string,
  fallbackName = "Candidate",
  fallbackEmail = "you@example.com",
  schoolNameOverride = "",
  weeklyGoal = 5,
  excludedCompanies: string[] = []
): UserProfile {
  if (!rawText || !rawText.trim()) {
    return {
      name: fallbackName,
      email: fallbackEmail,
      schoolName: schoolNameOverride,
      weeklyGoal,
      excludedCompanies,
      education: [],
      pastCompanies: [],
      skills: [],
      interests: [],
      highlightProject: "",
      targetRole: "Founding Full-Stack Engineer",
    };
  }

  const lower = rawText.toLowerCase();

  const skills = KNOWN_SKILLS.filter((skill) =>
    lower.includes(skill.toLowerCase())
  );

  const education = KNOWN_COLLEGES.filter((college) =>
    lower.includes(college.toLowerCase())
  );
  if (lower.includes("masai") && !education.includes("Masai School")) {
    education.push("Masai School");
  }
  if (schoolNameOverride.trim() && !education.includes(schoolNameOverride.trim())) {
    education.unshift(schoolNameOverride.trim());
  }

  const interests: string[] = [];
  if (lower.includes("ai") || lower.includes("llm") || lower.includes("openai") || lower.includes("whisper")) {
    interests.push("Consumer AI & AI Agents");
  }
  if (lower.includes("health") || lower.includes("healthcare")) {
    interests.push("Consumer HealthTech");
  }
  if (lower.includes("fintech") || lower.includes("finance") || lower.includes("payment")) {
    interests.push("Consumer FinTech");
  }
  if (lower.includes("d2c") || lower.includes("commerce") || lower.includes("creator")) {
    interests.push("D2C & E-Commerce");
  }
  if (lower.includes("saas") || lower.includes("b2b") || lower.includes("platform")) {
    interests.push("B2B SaaS & Automation");
  }
  if (lower.includes("devtools") || lower.includes("sdk") || lower.includes("api") || lower.includes("fastapi")) {
    interests.push("AI Developer Tools");
  }

  const sentences = rawText
    .split(/(?<=[.!?])\s+|\s*•\s*/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 30 && s.length <= 190);

  const highlightProject =
    sentences.find((s) => /\b(built|shipped|developed|created|launched|architected|scaled)\b/i.test(s)) ||
    "Built and shipped full-stack AI workflows and consumer web products from zero to production.";

  const detectedSchool = schoolNameOverride.trim() || education[0] || "";

  return {
    name: fallbackName,
    email: fallbackEmail,
    schoolName: detectedSchool,
    weeklyGoal,
    excludedCompanies,
    education: education.length > 0 ? education : ["Computer Science / Engineering"],
    pastCompanies: [],
    skills: skills.length > 0 ? skills : ["React", "TypeScript", "Python", "FastAPI", "Full-Stack"],
    interests: interests.length > 0 ? interests : ["Consumer AI & AI Agents", "B2B SaaS & Automation"],
    highlightProject,
    targetRole: "Founding Full-Stack Engineer",
  };
}

function computeCosineSimilarity(tokensA: string[], tokensB: string[]): number {
  const set = new Set([...tokensA, ...tokensB]);
  if (set.size === 0) return 0;

  let dot = 0;
  let normA = 0;
  let normB = 0;

  set.forEach((token) => {
    const a = tokensA.filter((t) => t === token).length;
    const b = tokensB.filter((t) => t === token).length;
    dot += a * b;
    normA += a * a;
    normB += b * b;
  });

  if (normA === 0 || normB === 0) return 0;
  return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function generatePermutations(founderName: string, domain: string): string[] {
  const parts = founderName.toLowerCase().replace(/[^a-z\s]/g, "").split(/\s+/);
  const first = parts[0] || "founder";
  const last = parts[parts.length - 1] || "";

  if (!last || first === last) {
    return [`${first}@${domain}`, `founder@${domain}`];
  }
  return [
    `${first}@${domain}`,
    `${first}.${last}@${domain}`,
    `${first[0]}${last}@${domain}`,
    `${first}${last[0]}@${domain}`,
  ];
}

export function rankStartups(profile: UserProfile, startups: StartupFounder[]): RankedMatch[] {
  const excluded = (profile.excludedCompanies || [])
    .map((c) => c.trim().toLowerCase())
    .filter(Boolean);

  const eligibleStartups = startups.filter(
    (s) =>
      !excluded.some(
        (ex) =>
          s.company.toLowerCase().includes(ex) || s.founderName.toLowerCase().includes(ex)
      )
  );

  const userTokens = tokenize(
    [
      ...profile.skills,
      ...profile.interests,
      ...profile.education,
      ...profile.pastCompanies,
      profile.schoolName,
      profile.highlightProject,
      profile.targetRole,
    ].join(" ")
  );

  return eligibleStartups
    .map((founder) => {
      const reasons: string[] = [];
      let rawScore = 42;

      const founderTokens = tokenize(
        [founder.sector, founder.bio, ...founder.tags, ...founder.almaMater].join(" ")
      );
      const cosine = computeCosineSimilarity(userTokens, founderTokens);
      rawScore += Math.round(cosine * 45);

      const matchedSkills = founder.tags.filter((tag) =>
        profile.skills.some((s) => s.toLowerCase() === tag.toLowerCase())
      );
      if (matchedSkills.length > 0) {
        rawScore += Math.min(matchedSkills.length * 7, 24);
        reasons.push(`Shared stack & focus: ${matchedSkills.slice(0, 3).join(", ")}`);
      }

      const sectorMatch = profile.interests.find(
        (interest) =>
          founder.sector.toLowerCase().includes(interest.toLowerCase().split(" ")[0]) ||
          interest.toLowerCase().includes(founder.sector.toLowerCase().split(" ")[0])
      );
      if (sectorMatch) {
        rawScore += 12;
        reasons.push(`Matches your interest in ${sectorMatch}`);
      }

      const sharedEdu = founder.almaMater.find((edu) =>
        profile.education.some((uEdu) => uEdu.toLowerCase().includes(edu.toLowerCase()))
      );
      if (sharedEdu) {
        rawScore += 15;
        reasons.push(`Shared alumni network (${sharedEdu})`);
      }

      const sharedComp = founder.pastCompanies.find((comp) =>
        profile.pastCompanies.some((uComp) => uComp.toLowerCase().includes(comp.toLowerCase()))
      );
      if (sharedComp) {
        rawScore += 15;
        reasons.push(`Both worked at ${sharedComp}`);
      }

      if (reasons.length === 0) {
        reasons.push(`High-growth ${founder.stage} team in ${founder.sector}`);
      }

      const finalScore = Math.min(98, Math.max(54, rawScore));
      const firstName = founder.founderName.split(" ")[0];
      const permutations = generatePermutations(founder.founderName, founder.domain);

      const skillsSummary =
        profile.skills.length > 0 ? profile.skills.slice(0, 4).join(", ") : "full-stack AI systems";
      const rawHook =
        profile.highlightProject ||
        "built and shipped end-to-end web and AI products from zero to production";
      const cleanHook =
        rawHook.charAt(0).toLowerCase() + rawHook.slice(1).replace(/\.$/, "");

      const schoolPrefix = profile.schoolName?.trim()
        ? `${profile.schoolName.trim()} Builder — `
        : "";
      const draftSubject = `${schoolPrefix}${profile.targetRole} (${matchedSkills[0] || "AI"}) | ${founder.company}`;
      const draftBody = `Hi ${firstName},\n\n${founder.hook}\n\nI'm a ${profile.targetRole} working with ${skillsSummary}. Recently, I ${cleanHook}.\n\nWould love to share a quick 2-minute Loom or prototype idea tailored to ${founder.company}—open to a brief chat this week?\n\nBest,\n${profile.name || "Candidate"}`;

      return {
        founder,
        score: finalScore,
        reasons,
        matchedSkills,
        suggestedEmail: permutations[0],
        permutations,
        draftSubject,
        draftBody,
      };
    })
    .sort((a, b) => b.score - a.score);
}