import React, { useState } from "react";
import {
  ExternalLink,
  Kanban,
  Table2,
  ArrowRight,
  Clock,
  CheckCircle2,
  MessageSquare,
  Calendar,
  Send,
  Download,
  Target,
  Reply,
} from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export type OutreachStatus =
  | "Drafted"
  | "Test Sent"
  | "Replied"
  | "Meeting Set"
  | "Completed";

export interface TrackerItem {
  founderId: string;
  founderName: string;
  company: string;
  role: string;
  subject: string;
  status: OutreachStatus;
  updatedAt: string;
  previewUrl?: string;
  meetingSlot?: string;
}

interface TrackerStepProps {
  items: TrackerItem[];
  weeklyGoal?: number;
  onStatusChange: (founderId: string, status: OutreachStatus, meetingSlot?: string) => void;
  onDraftFollowUp?: (item: TrackerItem) => void;
}

const PIPELINE_COLUMNS: {
  id: OutreachStatus;
  label: string;
  subtitle: string;
  nextAction: string;
  nextStatus?: OutreachStatus;
  nextLabel?: string;
  accent: string;
}[] = [
  {
    id: "Test Sent",
    label: "Contacted",
    subtitle: "Waiting for a response",
    nextAction: "Follow-up 1 due in 3 days",
    nextStatus: "Replied",
    nextLabel: "Mark Replied",
    accent: "bg-indigo-600",
  },
  {
    id: "Replied",
    label: "Replied",
    subtitle: "Ready for your next move",
    nextAction: "Share 2–3 time slots for a 15-min chat",
    nextStatus: "Meeting Set",
    nextLabel: "Book Chat",
    accent: "bg-amber-500",
  },
  {
    id: "Meeting Set",
    label: "Meeting set",
    subtitle: "Upcoming conversations",
    nextAction: "Prep 2-min product Loom & questions",
    nextStatus: "Completed",
    nextLabel: "Complete",
    accent: "bg-violet-600",
  },
  {
    id: "Completed",
    label: "Completed",
    subtitle: "Founder chats you have had",
    nextAction: "Send thank-you note & follow-up build",
    accent: "bg-emerald-600",
  },
];

export default function TrackerStep({
  items,
  weeklyGoal = 5,
  onStatusChange,
  onDraftFollowUp,
}: TrackerStepProps) {
  const [viewMode, setViewMode] = useState<"board" | "table">("board");

  const sentCount = items.filter((i) => i.status === "Test Sent").length;
  const repliedCount = items.filter((i) => i.status === "Replied").length;
  const meetingCount = items.filter((i) => i.status === "Meeting Set").length;
  const completedCount = items.filter((i) => i.status === "Completed").length;
  const totalCount = items.length;

  const chatsAchieved = meetingCount + completedCount;
  const goalPct = Math.min(100, Math.round((chatsAchieved / Math.max(1, weeklyGoal)) * 100));
  const replyRate =
    totalCount > 0
      ? Math.round(((repliedCount + meetingCount + completedCount) / totalCount) * 100)
      : 0;

  const handleExportCSV = () => {
    const headers = ["Founder", "Company", "Role", "Subject", "Status", "Meeting Slot", "Updated"];
    const rows = items.map((i) => [
      `"${i.founderName}"`,
      `"${i.company}"`,
      `"${i.role}"`,
      `"${i.subject.replace(/"/g, '""')}"`,
      `"${i.status}"`,
      `"${i.meetingSlot || ""}"`,
      `"${i.updatedAt}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "scoutindia_outreach_pipeline.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Pipeline & Insights</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Track outreach conversion, trigger 1-click follow-ups, and monitor your weekly goal.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {items.length > 0 && (
            <Button
              size="sm"
              variant="outline"
              onClick={handleExportCSV}
              className="h-8 rounded-xl text-xs bg-white"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              Export CSV
            </Button>
          )}

          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
            <button
              type="button"
              onClick={() => setViewMode("board")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === "board"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Kanban className="w-3.5 h-3.5" />
              Board
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === "table"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <Table2 className="w-3.5 h-3.5" />
              Table
            </button>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            <div>
              <p className="text-lg font-bold text-slate-900">{totalCount}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Send className="w-3 h-3 text-indigo-500" /> Total Leads
              </p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{sentCount}</p>
              <p className="text-[11px] text-slate-500">Contacted</p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{repliedCount}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <MessageSquare className="w-3 h-3 text-amber-500" /> Replied ({replyRate}%)
              </p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{meetingCount}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <Calendar className="w-3 h-3 text-violet-500" /> Meeting Set
              </p>
            </div>
            <div>
              <p className="text-lg font-bold text-slate-900">{completedCount}</p>
              <p className="text-[11px] text-slate-500 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-500" /> Completed
              </p>
            </div>
          </div>

          <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden flex">
            {totalCount > 0 && (
              <>
                <div
                  style={{ width: `${(sentCount / totalCount) * 100}%` }}
                  className="bg-indigo-500 transition-all"
                />
                <div
                  style={{ width: `${(repliedCount / totalCount) * 100}%` }}
                  className="bg-amber-400 transition-all"
                />
                <div
                  style={{ width: `${(meetingCount / totalCount) * 100}%` }}
                  className="bg-violet-500 transition-all"
                />
                <div
                  style={{ width: `${(completedCount / totalCount) * 100}%` }}
                  className="bg-emerald-500 transition-all"
                />
              </>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col justify-between space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-indigo-600" />
              Weekly Coffee Chat Goal
            </span>
            <Badge variant="outline" className="text-[11px] font-semibold">
              {chatsAchieved} of {weeklyGoal}
            </Badge>
          </div>
          <p className="text-[11px] text-slate-500">
            Move cards to <strong>Meeting Set</strong> or <strong>Completed</strong> to hit your
            weekly target.
          </p>
          <div className="space-y-1">
            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
              <div
                style={{ width: `${goalPct}%` }}
                className="h-full bg-emerald-500 rounded-full transition-all"
              />
            </div>
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>{goalPct}% achieved</span>
              <span>Configured in Profile</span>
            </div>
          </div>
        </div>
      </div>

      {items.length === 0 ? (
        <Card className="rounded-2xl shadow-sm">
          <CardContent className="text-center py-14 text-sm text-slate-500">
            No test emails sent yet. Go to <strong>Review & Send</strong> and click{" "}
            <strong>Approve & Send Test</strong> to populate your pipeline.
          </CardContent>
        </Card>
      ) : viewMode === "board" ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4 items-start">
          {PIPELINE_COLUMNS.map((col) => {
            const colItems = items.filter((i) =>
              col.id === "Test Sent"
                ? i.status === "Test Sent" || i.status === "Drafted"
                : i.status === col.id
            );

            return (
              <div
                key={col.id}
                className="rounded-2xl border border-slate-200 bg-slate-100/70 p-3 space-y-3 min-h-[340px]"
              >
                <div className="flex items-start justify-between px-1">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${col.accent}`} />
                      <h3 className="text-xs font-bold text-slate-900">{col.label}</h3>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{col.subtitle}</p>
                  </div>
                  <Badge variant="secondary" className="text-[11px] bg-white">
                    {colItems.length}
                  </Badge>
                </div>

                <div className="space-y-2.5">
                  {colItems.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-slate-200 bg-white/50 p-4 text-center text-[11px] text-slate-400">
                      No founders in this stage
                    </div>
                  ) : (
                    colItems.map((item) => {
                      const initials = item.founderName
                        .split(" ")
                        .map((n) => n[0])
                        .join("")
                        .slice(0, 2);

                      return (
                        <div
                          key={item.founderId}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-2.5"
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                              {initials}
                            </div>
                            <div className="min-w-0">
                              <p className="text-xs font-semibold text-slate-900 truncate">
                                {item.founderName}
                              </p>
                              <p className="text-[11px] text-slate-500 truncate">
                                {item.role} at {item.company}
                              </p>
                            </div>
                          </div>

                          <p className="text-[11px] text-slate-600 line-clamp-1 bg-slate-50 px-2 py-1 rounded-md border border-slate-100">
                            {item.subject}
                          </p>

                          {col.id === "Meeting Set" && (
                            <div className="space-y-1">
                              <label className="text-[10px] font-semibold text-violet-700 flex items-center gap-1">
                                <Calendar className="w-3 h-3" /> Coffee Chat Slot
                              </label>
                              <input
                                type="text"
                                value={item.meetingSlot || ""}
                                onChange={(e) =>
                                  onStatusChange(item.founderId, "Meeting Set", e.target.value)
                                }
                                placeholder="e.g. Tue Dec 8, 4:00 PM IST"
                                className="w-full text-[11px] border border-violet-200 bg-violet-50/50 rounded-md px-2 py-1 text-slate-800"
                              />
                            </div>
                          )}

                          <div className="text-[11px] text-indigo-600 font-medium flex items-center gap-1">
                            <Clock className="w-3 h-3 shrink-0" />
                            <span className="truncate">{col.nextAction}</span>
                          </div>

                          {/* 1-Click Follow-Up Bump Button on Contacted Cards */}
                          {col.id === "Test Sent" && onDraftFollowUp && (
                            <button
                              type="button"
                              onClick={() => onDraftFollowUp(item)}
                              className="w-full inline-flex items-center justify-center gap-1 text-[11px] font-medium text-slate-700 hover:text-indigo-700 bg-slate-100 hover:bg-indigo-50 py-1 rounded-md transition"
                            >
                              <Reply className="w-3 h-3" />
                              Draft Follow-Up 1
                            </button>
                          )}

                          <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                            {item.previewUrl ? (
                              <a
                                href={item.previewUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="text-[11px] text-slate-500 hover:text-indigo-600 inline-flex items-center gap-1"
                              >
                                Proof <ExternalLink className="w-3 h-3" />
                              </a>
                            ) : (
                              <span className="text-[10px] text-slate-400">{item.updatedAt}</span>
                            )}

                            {col.nextStatus && (
                              <button
                                type="button"
                                onClick={() =>
                                  onStatusChange(
                                    item.founderId,
                                    col.nextStatus!,
                                    col.nextStatus === "Meeting Set"
                                      ? "Tue, 4:00 PM IST"
                                      : item.meetingSlot
                                  )
                                }
                                className="inline-flex items-center gap-1 text-[11px] font-semibold text-indigo-600 hover:text-indigo-800 bg-indigo-50 hover:bg-indigo-100 px-2 py-0.5 rounded-md transition"
                              >
                                {col.nextLabel} <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <Card className="rounded-2xl shadow-sm overflow-hidden">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Founder</TableHead>
                <TableHead>Subject</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead>Stage</TableHead>
                <TableHead>Sandbox Proof</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item.founderId}>
                  <TableCell className="font-medium text-xs">
                    {item.founderName}
                    <div className="text-[11px] text-slate-500 font-normal">{item.company}</div>
                  </TableCell>
                  <TableCell className="text-slate-600 text-xs max-w-xs truncate">
                    {item.subject}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">{item.updatedAt}</TableCell>
                  <TableCell>
                    <select
                      value={item.status}
                      onChange={(e) =>
                        onStatusChange(item.founderId, e.target.value as OutreachStatus)
                      }
                      className="border border-slate-200 rounded-lg px-2.5 py-1 text-xs font-medium bg-slate-50"
                    >
                      <option value="Test Sent">Contacted (Test Sent)</option>
                      <option value="Replied">Replied</option>
                      <option value="Meeting Set">Meeting Set</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </TableCell>
                  <TableCell>
                    {item.previewUrl ? (
                      <a
                        href={item.previewUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-indigo-600 hover:underline inline-flex items-center gap-1"
                      >
                        View Email <ExternalLink className="w-3 h-3" />
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">Saved</span>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      )}
    </div>
  );
}