"use client";

import React, { useState, useMemo, useEffect } from "react";
import startupsData from "@/data/startups.json";
import { supabase } from "@/lib/supabase";
import {
  extractProfileFromText,
  rankStartups,
  RankedMatch,
  UserProfile,
} from "@/lib/engine";
import LandingAuth, { AuthUser } from "@/components/LandingAuth";
import Sidebar, { TabId } from "@/components/Sidebar";
import ProfileStep from "@/components/ProfileStep";
import MatchesStep from "@/components/MatchesStep";
import ComposeStep from "@/components/ComposeStep";
import TrackerStep, { OutreachStatus, TrackerItem } from "@/components/TrackerStep";
import FounderDrawer from "@/components/FounderDrawer";

const SAMPLE_RESUME = `Arjun Sharma | Full-Stack & AI Engineer
Email: arjun.sharma@example.com
Education: B.Tech Computer Science, IIT Bombay
Experience: Built full-stack AI agents, Next.js dashboards, and Python LLM pipelines. Shipped an automated WhatsApp D2C workflow engine and developer APIs with TypeScript and Node.js.
Interests: Consumer AI, AI Agents, FinTech, Developer Tools`;

function getTrackerKey(email: string) {
  return `proofr_tracker_${(email || "guest").trim().toLowerCase()}`;
}

function getProfileKey(email: string) {
  return `proofr_profile_${(email || "guest").trim().toLowerCase()}`;
}

function parseExcluded(raw: string): string[] {
  return raw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

export default function OutreachApp() {
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [activeTab, setActiveTab] = useState<TabId>("profile");
  const [rawResume, setRawResume] = useState<string>("");
  const [userName, setUserName] = useState<string>("");
  const [userEmail, setUserEmail] = useState<string>("");
  const [schoolName, setSchoolName] = useState<string>("");
  const [weeklyGoal, setWeeklyGoal] = useState<number>(5);
  const [excludedText, setExcludedText] = useState<string>("");
  const [profile, setProfile] = useState<UserProfile>(() =>
    extractProfileFromText("", "", "", "", 5, [])
  );

  const [startups, setStartups] = useState(startupsData);
  const [sectorFilter, setSectorFilter] = useState<string>("All");
  const [selectedDrawer, setSelectedDrawer] = useState<RankedMatch | null>(null);
  const [activeComposeId, setActiveComposeId] = useState<string>(startupsData[0].id);
  const [batchIds, setBatchIds] = useState<string[]>([]);
  const [editedSubjects, setEditedSubjects] = useState<Record<string, string>>({});
  const [editedBodies, setEditedBodies] = useState<Record<string, string>>({});
  const [sending, setSending] = useState<boolean>(false);
  const [lastPreviewUrl, setLastPreviewUrl] = useState<string | null>(null);
  const [mxResult, setMxResult] = useState<{ valid: boolean; records: string[] } | null>(null);
  const [tracker, setTracker] = useState<TrackerItem[]>([]);

  // Fetch startups from Supabase (/api/startups) with fallback to startups.json
  useEffect(() => {
    fetch("/api/startups")
      .then((r) => r.json())
      .then((d) => {
        if (Array.isArray(d.startups) && d.startups.length > 0) {
          setStartups(d.startups);
        }
      })
      .catch(() => {});
  }, []);

  const hydrateUserWorkspace = (user: AuthUser) => {
    setCurrentUser(user);
    setUserName(user.name);
    setUserEmail(user.email);

    if (user.isDemo || user.email === "arjun.sharma@example.com") {
      setRawResume(SAMPLE_RESUME);
      setSchoolName("IIT Bombay");
      setWeeklyGoal(5);
      setExcludedText("");
      setProfile(extractProfileFromText(SAMPLE_RESUME, user.name, user.email, "IIT Bombay", 5, []));
      const demoTracker = localStorage.getItem(getTrackerKey(user.email));
      setTracker(demoTracker ? JSON.parse(demoTracker) : []);
      return;
    }

    // 1. Load cached local profile immediately
    const savedProf = localStorage.getItem(getProfileKey(user.email));
    if (savedProf) {
      try {
        const parsed = JSON.parse(savedProf);
        const text = parsed.rawResume || "";
        const school = parsed.schoolName || "";
        const goal = parsed.weeklyGoal || 5;
        const excl = parsed.excludedText || "";
        setRawResume(text);
        setSchoolName(school);
        setWeeklyGoal(goal);
        setExcludedText(excl);
        setProfile(
          extractProfileFromText(text, user.name, user.email, school, goal, parseExcluded(excl))
        );
      } catch {}
    } else {
      setRawResume("");
      setSchoolName("");
      setWeeklyGoal(5);
      setExcludedText("");
      setProfile(extractProfileFromText("", user.name, user.email, "", 5, []));
    }

    // 2. Sync saved profile from Supabase `users` table
    if (supabase && user.email) {
      supabase
        .from("users")
        .select("raw_resume, school_name, weekly_goal, excluded_text")
        .eq("email", user.email.toLowerCase())
        .maybeSingle()
        .then(({ data }) => {
          if (data && (data.raw_resume || data.school_name)) {
            const text = data.raw_resume || "";
            const school = data.school_name || "";
            const goal = data.weekly_goal || 5;
            const excl = data.excluded_text || "";
            setRawResume(text);
            setSchoolName(school);
            setWeeklyGoal(goal);
            setExcludedText(excl);
            setProfile(
              extractProfileFromText(text, user.name, user.email, school, goal, parseExcluded(excl))
            );
            localStorage.setItem(
              getProfileKey(user.email),
              JSON.stringify({ rawResume: text, schoolName: school, weeklyGoal: goal, excludedText: excl })
            );
          }
        });
    }

    // 3. Load cached tracker immediately, then sync from Supabase `outreach_tracker`
    const userTracker = localStorage.getItem(getTrackerKey(user.email));
    setTracker(userTracker ? JSON.parse(userTracker) : []);

    if (supabase && user.email) {
      supabase
        .from("outreach_tracker")
        .select("*")
        .eq("user_email", user.email.toLowerCase())
        .order("updated_at", { ascending: false })
        .then(({ data }) => {
          if (data && data.length > 0) {
            const dbItems: TrackerItem[] = data.map((row: any) => ({
              founderId: row.founder_id,
              founderName: row.founder_name,
              company: row.company,
              role: row.role,
              subject: row.subject,
              status: row.status as OutreachStatus,
              meetingSlot: row.meeting_slot || undefined,
              previewUrl: row.preview_url || undefined,
              updatedAt: new Date(row.updated_at).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              }),
            }));
            setTracker(dbItems);
            localStorage.setItem(getTrackerKey(user.email), JSON.stringify(dbItems));
          }
        });
    }
  };

  useEffect(() => {
    const savedUser = localStorage.getItem("scoutindia_user");
    if (savedUser) {
      try {
        const parsed: AuthUser = JSON.parse(savedUser);
        if (parsed.email) {
          hydrateUserWorkspace(parsed);
        }
      } catch {}
    }
  }, []);

  const persistUserProfile = (text: string, school: string, goal: number, excl: string) => {
    if (!userEmail || currentUser?.isDemo) return;
    localStorage.setItem(
      getProfileKey(userEmail),
      JSON.stringify({ rawResume: text, schoolName: school, weeklyGoal: goal, excludedText: excl })
    );

    if (supabase) {
      supabase
        .from("users")
        .update({
          name: userName || userEmail.split("@")[0],
          raw_resume: text,
          school_name: school,
          weekly_goal: goal,
          excluded_text: excl,
        })
        .eq("email", userEmail.toLowerCase())
        .then(() => {});
    }
  };

  const saveTracker = (items: TrackerItem[]) => {
    setTracker(items);
    localStorage.setItem(getTrackerKey(userEmail), JSON.stringify(items));

    if (supabase && userEmail && !currentUser?.isDemo && items.length > 0) {
      const rows = items.map((t) => ({
        user_email: userEmail.toLowerCase(),
        founder_id: t.founderId,
        founder_name: t.founderName,
        company: t.company,
        role: t.role,
        subject: t.subject,
        status: t.status,
        meeting_slot: t.meetingSlot || null,
        preview_url: t.previewUrl || null,
        updated_at: new Date().toISOString(),
      }));
      supabase
        .from("outreach_tracker")
        .upsert(rows, { onConflict: "user_email,founder_id" })
        .then(() => {});
    }
  };

  const rankedMatches = useMemo(() => {
    const all = rankStartups(profile, startups);
    if (sectorFilter === "All") return all;
    return all.filter((m) => m.founder.sector.toLowerCase().includes(sectorFilter.toLowerCase()));
  }, [profile, startups, sectorFilter]);

  const currentComposeMatch =
    rankedMatches.find((m) => m.founder.id === activeComposeId) || rankedMatches[0];

  const handleLogout = () => {
    localStorage.removeItem("scoutindia_user");
    setCurrentUser(null);
    setRawResume("");
    setUserName("");
    setUserEmail("");
    setSchoolName("");
    setExcludedText("");
    setBatchIds([]);
    setTracker([]);
    setEditedSubjects({});
    setEditedBodies({});
    setProfile(extractProfileFromText("", "", "", "", 5, []));
    setActiveTab("profile");
  };

  if (!currentUser) {
    return <LandingAuth onAuthenticated={hydrateUserWorkspace} />;
  }

  const handleExtractProfile = () => {
    const extracted = extractProfileFromText(
      rawResume,
      userName,
      userEmail,
      schoolName,
      weeklyGoal,
      parseExcluded(excludedText)
    );
    const resolvedSchool = schoolName || extracted.schoolName;
    if (!schoolName && resolvedSchool) {
      setSchoolName(resolvedSchool);
    }
    setProfile(extracted);
    persistUserProfile(rawResume, resolvedSchool, weeklyGoal, excludedText);
    setActiveTab("matches");
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    let extractedText = "";

    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;

      const pageTexts: string[] = [];
      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const content = await page.getTextContent();
        const strings = content.items.map((item: any) => item.str || "");
        pageTexts.push(strings.join(" "));
      }
      extractedText = pageTexts.join("\n").replace(/\s+/g, " ").trim();
    } else {
      extractedText = await file.text();
    }

    const trimmed = extractedText.slice(0, 5000);
    setRawResume(trimmed);
    const extracted = extractProfileFromText(
      trimmed,
      userName,
      userEmail,
      schoolName,
      weeklyGoal,
      parseExcluded(excludedText)
    );
    const resolvedSchool = schoolName || extracted.schoolName;
    if (!schoolName && resolvedSchool) {
      setSchoolName(resolvedSchool);
    }
    setProfile(extracted);
    persistUserProfile(trimmed, resolvedSchool, weeklyGoal, excludedText);
  };

  const handleSendTestEmail = async () => {
    if (!currentComposeMatch) return;
    setSending(true);
    setLastPreviewUrl(null);
    const subject =
      editedSubjects[currentComposeMatch.founder.id] ?? currentComposeMatch.draftSubject;
    const body = editedBodies[currentComposeMatch.founder.id] ?? currentComposeMatch.draftBody;

    try {
      const res = await fetch("/api/test-send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toEmail: userEmail,
          subject,
          body,
          startupDomain: currentComposeMatch.founder.domain,
        }),
      });
      const data = await res.json();
      if (data.previewUrl) setLastPreviewUrl(data.previewUrl);
      if (typeof data.mxValid === "boolean") {
        setMxResult({ valid: data.mxValid, records: data.mxRecords || [] });
      }

      const nextTracker: TrackerItem[] = [
        {
          founderId: currentComposeMatch.founder.id,
          founderName: currentComposeMatch.founder.founderName,
          company: currentComposeMatch.founder.company,
          role: currentComposeMatch.founder.role,
          subject,
          status: "Test Sent",
          updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
          previewUrl: data.previewUrl,
        },
        ...tracker.filter((t) => t.founderId !== currentComposeMatch.founder.id),
      ];
      saveTracker(nextTracker);
    } finally {
      setSending(false);
    }
  };

  const updateTrackerStatus = (
    founderId: string,
    status: OutreachStatus,
    meetingSlot?: string
  ) => {
    saveTracker(
      tracker.map((t) =>
        t.founderId === founderId
          ? { ...t, status, meetingSlot: meetingSlot !== undefined ? meetingSlot : t.meetingSlot }
          : t
      )
    );
  };

  const handleDraftFollowUp = (item: TrackerItem) => {
    const firstName = item.founderName.split(" ")[0];
    setBatchIds([]);
    setActiveComposeId(item.founderId);
    setLastPreviewUrl(null);
    setMxResult(null);
    setEditedSubjects({
      ...editedSubjects,
      [item.founderId]: `Re: ${item.subject}`,
    });
    setEditedBodies({
      ...editedBodies,
      [item.founderId]: `Hi ${firstName},\n\nFloating this back to the top of your inbox in case it got buried—would still love to share a quick 2-minute prototype idea tailored to ${item.company}.\n\nOpen to a brief 10-minute chat this week?\n\nBest,\n${userName || "Candidate"}`,
    });
    setActiveTab("compose");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col md:flex-row items-start">
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        matchCount={rankedMatches.length}
        trackerCount={tracker.length}
        userName={userName || "Candidate"}
        onLogout={handleLogout}
      />

      <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-8">
        {activeTab === "profile" && (
          <ProfileStep
            userName={userName}
            setUserName={setUserName}
            userEmail={userEmail}
            setUserEmail={setUserEmail}
            schoolName={schoolName}
            setSchoolName={setSchoolName}
            weeklyGoal={weeklyGoal}
            setWeeklyGoal={setWeeklyGoal}
            excludedText={excludedText}
            setExcludedText={setExcludedText}
            rawResume={rawResume}
            setRawResume={setRawResume}
            profile={profile}
            onLoadSample={() => {
              setRawResume(SAMPLE_RESUME);
              setUserName("Arjun Sharma");
              setUserEmail("arjun.sharma@example.com");
              setSchoolName("IIT Bombay");
              setWeeklyGoal(5);
              setExcludedText("");
              setProfile(
                extractProfileFromText(
                  SAMPLE_RESUME,
                  "Arjun Sharma",
                  "arjun.sharma@example.com",
                  "IIT Bombay",
                  5,
                  []
                )
              );
            }}
            onFileUpload={handleFileUpload}
            onExtract={handleExtractProfile}
          />
        )}

        {activeTab === "matches" && (
          <MatchesStep
            matches={rankedMatches}
            sectorFilter={sectorFilter}
            setSectorFilter={setSectorFilter}
            onOpenDrawer={setSelectedDrawer}
            onSelectCompose={(id) => {
              setBatchIds([]);
              setActiveComposeId(id);
              setLastPreviewUrl(null);
              setMxResult(null);
              setActiveTab("compose");
            }}
            onStartBatch={(ids) => {
              setBatchIds(ids);
              setActiveComposeId(ids[0]);
              setLastPreviewUrl(null);
              setMxResult(null);
              setActiveTab("compose");
            }}
          />
        )}

        {activeTab === "compose" && currentComposeMatch && (
          <ComposeStep
            matches={rankedMatches}
            batchIds={batchIds}
            currentMatch={currentComposeMatch}
            userEmail={userEmail}
            subject={
              editedSubjects[currentComposeMatch.founder.id] ?? currentComposeMatch.draftSubject
            }
            body={editedBodies[currentComposeMatch.founder.id] ?? currentComposeMatch.draftBody}
            sending={sending}
            previewUrl={lastPreviewUrl}
            mxResult={mxResult}
            onSelectFounder={(id) => {
              setActiveComposeId(id);
              setLastPreviewUrl(null);
              setMxResult(null);
            }}
            onSubjectChange={(val) =>
              setEditedSubjects({ ...editedSubjects, [currentComposeMatch.founder.id]: val })
            }
            onBodyChange={(val) =>
              setEditedBodies({ ...editedBodies, [currentComposeMatch.founder.id]: val })
            }
            onResetDraft={() => {
              const nextB = { ...editedBodies };
              const nextS = { ...editedSubjects };
              delete nextB[currentComposeMatch.founder.id];
              delete nextS[currentComposeMatch.founder.id];
              setEditedBodies(nextB);
              setEditedSubjects(nextS);
            }}
            onSendTest={handleSendTestEmail}
          />
        )}

        {activeTab === "tracker" && (
          <TrackerStep
            items={tracker}
            weeklyGoal={weeklyGoal}
            onStatusChange={updateTrackerStatus}
            onDraftFollowUp={handleDraftFollowUp}
          />
        )}
      </main>

      <FounderDrawer
        match={selectedDrawer}
        onClose={() => setSelectedDrawer(null)}
        onCompose={(id) => {
          setBatchIds([]);
          setActiveComposeId(id);
          setSelectedDrawer(null);
          setActiveTab("compose");
        }}
      />
    </div>
  );
}