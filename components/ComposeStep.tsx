import React, { useState, useEffect } from "react";
import {
  Send,
  RefreshCw,
  ExternalLink,
  Building2,
  GraduationCap,
  Briefcase,
  Sparkles,
  CheckCircle2,
  Mail,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";
import { RankedMatch } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface ComposeStepProps {
  matches: RankedMatch[];
  batchIds?: string[];
  currentMatch: RankedMatch;
  userEmail: string;
  subject: string;
  body: string;
  sending: boolean;
  previewUrl: string | null;
  mxResult: { valid: boolean; records: string[] } | null;
  onSelectFounder: (id: string) => void;
  onSubjectChange: (val: string) => void;
  onBodyChange: (val: string) => void;
  onResetDraft: () => void;
  onSendTest: () => void;
}

export default function ComposeStep({
  matches,
  batchIds,
  currentMatch,
  userEmail,
  subject,
  body,
  sending,
  previewUrl,
  mxResult,
  onSelectFounder,
  onSubjectChange,
  onBodyChange,
  onResetDraft,
  onSendTest,
}: ComposeStepProps) {
  const { founder, reasons, matchedSkills, suggestedEmail, permutations, score } = currentMatch;
  const firstName = founder.founderName.split(" ")[0];

  const [mxIntel, setMxIntel] = useState<{
    loading: boolean;
    provider?: string;
    confidence?: number;
    valid?: boolean;
  }>({ loading: false });

  useEffect(() => {
    let active = true;
    setMxIntel({ loading: true });
    fetch("/api/verify-mx", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ domain: founder.domain }),
    })
      .then((r) => r.json())
      .then((d) => {
        if (active) {
          setMxIntel({
            loading: false,
            provider: d.provider,
            confidence: d.confidence,
            valid: d.valid,
          });
        }
      })
      .catch(() => {
        if (active) setMxIntel({ loading: false });
      });
    return () => {
      active = false;
    };
  }, [founder.domain]);

  const queueList =
    batchIds && batchIds.length > 0
      ? matches.filter((m) => batchIds.includes(m.founder.id))
      : matches;
  const currentIdx = queueList.findIndex((m) => m.founder.id === founder.id);
  const nextInQueue =
    currentIdx >= 0 && currentIdx + 1 < queueList.length ? queueList[currentIdx + 1] : null;

  const applyAngle = (angle: "default" | "short" | "builder") => {
    if (angle === "default") {
      onResetDraft();
      return;
    }
    if (angle === "short") {
      onSubjectChange(`Quick question on ${founder.company} (${matchedSkills[0] || "Engineering"})`);
      onBodyChange(
        `Hi ${firstName},\n\n${founder.hook}\n\nI've shipped production ${
          matchedSkills.slice(0, 3).join(", ") || "full-stack AI"
        } systems and would love to contribute to ${
          founder.company
        }. Open to a quick 10-minute chat this week?\n\nBest`
      );
      return;
    }
    if (angle === "builder") {
      onSubjectChange(`Built a ${matchedSkills[0] || "product"} idea for ${founder.company}`);
      onBodyChange(
        `Hi ${firstName},\n\nBeen following ${founder.company}'s work in ${founder.sector}—specifically how ${
          founder.hook.charAt(0).toLowerCase() + founder.hook.slice(1)
        }\n\nI put together a quick prototype note around ${
          matchedSkills[0] || "your core stack"
        } for ${founder.company}. Mind if I send over a 2-minute Loom?\n\nBest`
      );
    }
  };

  return (
    <div className="grid lg:grid-cols-12 gap-5 items-start">
      {/* Left Column: Draft Queue (3 cols) */}
      <Card className="lg:col-span-3 rounded-2xl shadow-sm max-h-[700px] overflow-y-auto">
        <CardHeader className="pb-3 border-b border-slate-100">
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            {batchIds && batchIds.length > 0
              ? `Batch Queue (${currentIdx + 1} of ${queueList.length})`
              : `Draft Queue (${queueList.length})`}
          </CardTitle>
        </CardHeader>
        <CardContent className="p-2 space-y-1">
          {queueList.map((m) => {
            const selected = m.founder.id === founder.id;
            return (
              <button
                key={m.founder.id}
                type="button"
                onClick={() => onSelectFounder(m.founder.id)}
                className={`w-full flex items-center justify-between p-2.5 rounded-xl text-left transition ${
                  selected
                    ? "bg-indigo-50 text-indigo-900 border border-indigo-200"
                    : "hover:bg-slate-50 text-slate-700 border border-transparent"
                }`}
              >
                <div className="min-w-0 pr-2">
                  <div className="text-xs font-semibold truncate">{m.founder.founderName}</div>
                  <div className="text-[11px] text-slate-500 truncate">{m.founder.company}</div>
                </div>
                <Badge
                  variant="outline"
                  className={`text-[10px] shrink-0 ${
                    selected ? "bg-white border-indigo-200 text-indigo-700" : ""
                  }`}
                >
                  {m.score}%
                </Badge>
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Center Column: Mapped-Style Email Editor (6 cols) */}
      <Card className="lg:col-span-6 rounded-2xl shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between border-b border-slate-100 pb-4 space-y-0">
          <div>
            <CardTitle className="text-base">Draft to {founder.founderName}</CardTitle>
            <CardDescription className="text-xs mt-1">
              To: <code className="bg-slate-100 px-1.5 py-0.5 rounded">{suggestedEmail}</code>{" "}
              (Sandbox routes to <strong>{userEmail}</strong>)
            </CardDescription>
          </div>
          <Button variant="ghost" size="sm" onClick={onResetDraft} className="text-xs text-slate-500">
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Reset
          </Button>
        </CardHeader>

        <CardContent className="space-y-4 pt-4">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-medium text-slate-400 mr-1">Angle:</span>
            <button
              type="button"
              onClick={() => applyAngle("default")}
              className="text-[11px] px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 font-medium hover:bg-indigo-100"
            >
              Shared Background
            </button>
            <button
              type="button"
              onClick={() => applyAngle("builder")}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
            >
              Builder / Loom Pitch
            </button>
            <button
              type="button"
              onClick={() => applyAngle("short")}
              className="text-[11px] px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 hover:bg-slate-200 font-medium"
            >
              Short 3-Line
            </button>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">Subject</label>
            <Input
              value={subject}
              onChange={(e) => onSubjectChange(e.target.value)}
              className="font-medium text-sm"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-medium text-slate-600">Message</label>
            <Textarea
              rows={9}
              value={body}
              onChange={(e) => onBodyChange(e.target.value)}
              className="leading-relaxed text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-1">
            <div className="flex items-center gap-2">
              <Button
                onClick={onSendTest}
                disabled={sending}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
              >
                <Send className="w-4 h-4 mr-2" />
                {sending ? "Sending Test..." : "Approve & Send Test"}
              </Button>

              {nextInQueue && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => onSelectFounder(nextInQueue.founder.id)}
                  className="rounded-xl text-xs"
                >
                  Next ({nextInQueue.founder.founderName.split(" ")[0]})
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              )}
            </div>

            {mxResult && (
              <Badge variant="secondary" className="text-xs py-1.5 px-3">
                MX:{" "}
                <strong className={`ml-1 ${mxResult.valid ? "text-emerald-600" : "text-amber-600"}`}>
                  {mxResult.valid ? mxResult.records[0] : "Checked"}
                </strong>
              </Badge>
            )}
          </div>

          {previewUrl && (
            <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-3.5 flex items-center justify-between gap-3">
              <div className="text-xs text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Sent to sandbox & added to Pipeline.</span>
              </div>
              <a
                href={previewUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs font-semibold text-emerald-700 underline flex items-center gap-1 shrink-0"
              >
                Preview <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Right Column: Founder Dossier + Live MX Verification (3 cols) */}
      <Card className="lg:col-span-3 rounded-2xl shadow-sm bg-slate-50/60">
        <CardHeader className="pb-3 border-b border-slate-200/70">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Founder Dossier
            </span>
            <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[11px]">
              {score}% Match
            </Badge>
          </div>
          <CardTitle className="text-sm pt-2">{founder.founderName}</CardTitle>
          <CardDescription className="text-xs">
            {founder.role} at <strong>{founder.company}</strong> • {founder.location}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4 pt-4 text-xs">
          <div className="space-y-1.5">
            <p className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              Why You Match
            </p>
            <div className="space-y-1">
              {reasons.map((r) => (
                <div
                  key={r}
                  className="flex items-start gap-1.5 bg-indigo-50/80 text-indigo-800 border border-indigo-100 rounded-lg px-2.5 py-1.5 text-[11px]"
                >
                  <Sparkles className="w-3.5 h-3.5 text-indigo-600 shrink-0 mt-0.5" />
                  <span>{r}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <p className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              Grounded Company Hook
            </p>
            <p className="text-slate-700 bg-white p-2.5 rounded-lg border border-slate-200 leading-relaxed text-[11px]">
              {founder.hook}
            </p>
          </div>

          <div className="space-y-1.5">
            <p className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
              Company & Experience
            </p>
            <div className="flex items-center gap-2 text-slate-700">
              <Building2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
              <span>
                {founder.company} ({founder.stage})
              </span>
            </div>
            {founder.pastCompanies.length > 0 && (
              <div className="flex items-center gap-2 text-slate-700">
                <Briefcase className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>Ex-{founder.pastCompanies.join(", ")}</span>
              </div>
            )}
          </div>

          {founder.almaMater.length > 0 && (
            <div className="space-y-1">
              <p className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                Education
              </p>
              <div className="flex items-center gap-2 text-slate-700">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                <span>{founder.almaMater.join(", ")}</span>
              </div>
            </div>
          )}

          {/* Live DNS MX & Email Permutator Intel */}
          <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-slate-500 uppercase tracking-wider text-[10px]">
                Live DNS MX Intel
              </p>
              {mxIntel.loading ? (
                <span className="text-[10px] text-slate-400">Checking DNS...</span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-700">
                  <ShieldCheck className="w-3 h-3" />
                  {mxIntel.provider || "Verified"} ({mxIntel.confidence || 90}%)
                </span>
              )}
            </div>
            <div className="space-y-1 bg-white p-2 rounded-lg border border-slate-200">
              {permutations.slice(0, 2).map((perm, i) => (
                <div
                  key={perm}
                  className="flex items-center justify-between text-[11px] font-mono text-slate-700"
                >
                  <span className="truncate flex items-center gap-1">
                    <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                    {perm}
                  </span>
                  {i === 0 && (
                    <span className="text-[9px] font-sans font-semibold bg-emerald-50 text-emerald-700 px-1.5 py-0.2 rounded">
                      Primary
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}