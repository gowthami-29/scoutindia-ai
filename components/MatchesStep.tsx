import React, { useState, useMemo } from "react";
import {
  Mail,
  Search,
  Table2,
  PanelRightOpen,
  Sparkles,
  Building2,
  GraduationCap,
  Briefcase,
  MapPin,
  ArrowRight,
  ExternalLink,
  CheckSquare,
  Square,
} from "lucide-react";
import { RankedMatch } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

interface MatchesStepProps {
  matches: RankedMatch[];
  sectorFilter: string;
  setSectorFilter: (sector: string) => void;
  onOpenDrawer: (match: RankedMatch) => void;
  onSelectCompose: (founderId: string) => void;
  onStartBatch?: (founderIds: string[]) => void;
}

export default function MatchesStep({
  matches,
  sectorFilter,
  setSectorFilter,
  onOpenDrawer,
  onSelectCompose,
  onStartBatch,
}: MatchesStepProps) {
  const [viewMode, setViewMode] = useState<"table" | "dossier">("table");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDossierId, setSelectedDossierId] = useState<string | null>(null);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const filteredMatches = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return matches;
    return matches.filter(
      (m) =>
        m.founder.founderName.toLowerCase().includes(q) ||
        m.founder.company.toLowerCase().includes(q) ||
        m.founder.sector.toLowerCase().includes(q) ||
        m.founder.location.toLowerCase().includes(q) ||
        m.founder.almaMater.some((a) => a.toLowerCase().includes(q)) ||
        m.reasons.some((r) => r.toLowerCase().includes(q))
    );
  }, [matches, searchQuery]);

  const activeDossier =
    filteredMatches.find((m) => m.founder.id === selectedDossierId) || filteredMatches[0];

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === filteredMatches.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(filteredMatches.map((m) => m.founder.id));
    }
  };

  const handleLaunchBatch = () => {
    const ids =
      selectedIds.length > 0
        ? selectedIds
        : filteredMatches.slice(0, 5).map((m) => m.founder.id);
    if (ids.length === 0) return;
    if (onStartBatch) {
      onStartBatch(ids);
    } else {
      onSelectCompose(ids[0]);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">People</h2>
            <Badge variant="secondary" className="text-xs font-medium">
              {filteredMatches.length} ranked
            </Badge>
          </div>
          <p className="text-xs text-slate-500 mt-0.5">
            Ranked by stack cosine similarity, sector alignment, and shared alma mater.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 shadow-2xs">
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
            <button
              type="button"
              onClick={() => setViewMode("dossier")}
              className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-medium transition ${
                viewMode === "dossier"
                  ? "bg-indigo-600 text-white"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              <PanelRightOpen className="w-3.5 h-3.5" />
              Dossier
            </button>
          </div>
        </div>
      </div>

      {/* Mapped-style Daily Batch / Selection Banner */}
      {filteredMatches.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-200/80 bg-indigo-50/70 px-4 py-2.5">
          <div className="flex items-center gap-2 text-xs text-indigo-950">
            <Sparkles className="w-4 h-4 text-indigo-600 shrink-0" />
            <span>
              {selectedIds.length > 0 ? (
                <>
                  <strong>{selectedIds.length} founders selected</strong> for your outreach batch.
                </>
              ) : (
                <>
                  <strong>Top {Math.min(5, filteredMatches.length)} founder emails</strong>{" "}
                  suggested for today—or check boxes below to build a custom batch.
                </>
              )}
            </span>
          </div>
          <Button
            size="sm"
            onClick={handleLaunchBatch}
            className="h-7 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-xs px-3"
          >
            {selectedIds.length > 0 ? `Draft ${selectedIds.length} Selected` : "Start Top 5 Batch"}{" "}
            <ArrowRight className="w-3.5 h-3.5 ml-1" />
          </Button>
        </div>
      )}

      {/* Search Bar & Sector Filter Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-sm">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search founder, startup, college, or city..."
            className="pl-8 h-8 text-xs bg-white rounded-xl"
          />
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {["All", "AI", "FinTech", "SaaS", "D2C"].map((cat) => (
            <Button
              key={cat}
              size="sm"
              variant={sectorFilter === cat ? "default" : "outline"}
              onClick={() => setSectorFilter(cat)}
              className={`rounded-full h-7 text-xs ${
                sectorFilter === cat ? "bg-indigo-600 hover:bg-indigo-700 text-white" : "bg-white"
              }`}
            >
              {cat}
            </Button>
          ))}
        </div>
      </div>

      {/* VIEW 1: MAPPED-STYLE RANKED TABLE WITH MULTI-SELECT */}
      {viewMode === "table" && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <th className="py-3 pl-3.5 pr-1 w-8">
                    <button
                      type="button"
                      onClick={toggleSelectAll}
                      className="text-slate-400 hover:text-indigo-600 flex items-center"
                      title="Select all"
                    >
                      {selectedIds.length === filteredMatches.length && filteredMatches.length > 0 ? (
                        <CheckSquare className="w-4 h-4 text-indigo-600" />
                      ) : (
                        <Square className="w-4 h-4" />
                      )}
                    </button>
                  </th>
                  <th className="py-3 px-2.5 w-10">Rank</th>
                  <th className="py-3 px-3">Founder</th>
                  <th className="py-3 px-3">Role</th>
                  <th className="py-3 px-3">Startup</th>
                  <th className="py-3 px-3">Sector</th>
                  <th className="py-3 px-3">Location</th>
                  <th className="py-3 px-3">University</th>
                  <th className="py-3 px-3">Connection / Match</th>
                  <th className="py-3 px-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {filteredMatches.map((match, idx) => {
                  const isChecked = selectedIds.includes(match.founder.id);
                  const initials = match.founder.founderName
                    .split(" ")
                    .map((n) => n[0])
                    .join("")
                    .slice(0, 2);
                  return (
                    <tr
                      key={match.founder.id}
                      onClick={() => onOpenDrawer(match)}
                      className={`hover:bg-indigo-50/40 cursor-pointer transition group ${
                        isChecked ? "bg-indigo-50/30" : ""
                      }`}
                    >
                      <td
                        className="py-3 pl-3.5 pr-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleSelect(match.founder.id);
                        }}
                      >
                        {isChecked ? (
                          <CheckSquare className="w-4 h-4 text-indigo-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-300 hover:text-indigo-500" />
                        )}
                      </td>
                      <td className="py-3 px-2.5 font-mono text-slate-400 font-semibold">
                        {idx + 1}
                      </td>
                      <td className="py-3 px-3">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 font-bold text-[11px] flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                          <div>
                            <div className="font-semibold text-slate-900 group-hover:text-indigo-700">
                              {match.founder.founderName}
                            </div>
                            <div className="text-[10px] font-semibold text-emerald-600">
                              {match.score}% fit
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{match.founder.role}</td>
                      <td className="py-3 px-3">
                        <div className="font-semibold text-slate-800">{match.founder.company}</div>
                        <div className="text-[10px] text-slate-400">{match.founder.stage}</div>
                      </td>
                      <td className="py-3 px-3 text-slate-600">{match.founder.sector}</td>
                      <td className="py-3 px-3 text-slate-500">{match.founder.location}</td>
                      <td className="py-3 px-3 text-slate-600">
                        {match.founder.almaMater[0] || "—"}
                      </td>
                      <td className="py-3 px-3 max-w-[200px]">
                        <span className="inline-block truncate max-w-full rounded-md bg-indigo-50 text-indigo-700 border border-indigo-100 px-2 py-0.5 text-[11px] font-medium">
                          ✦ {match.reasons[0]}
                        </span>
                      </td>
                      <td
                        className="py-3 px-3.5 text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="sm"
                          onClick={() => onSelectCompose(match.founder.id)}
                          className="h-7 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] px-2.5"
                        >
                          <Mail className="w-3 h-3 mr-1" />
                          Draft
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* VIEW 2: SPLIT DOSSIER VIEW */}
      {viewMode === "dossier" && activeDossier && (
        <div className="grid md:grid-cols-12 gap-4 items-start">
          <div className="md:col-span-5 rounded-2xl border border-slate-200 bg-white divide-y divide-slate-100 max-h-[640px] overflow-y-auto shadow-sm">
            {filteredMatches.map((m, idx) => {
              const isSelected = m.founder.id === activeDossier.founder.id;
              return (
                <button
                  key={m.founder.id}
                  type="button"
                  onClick={() => setSelectedDossierId(m.founder.id)}
                  className={`w-full p-3.5 text-left transition flex items-start justify-between gap-2 ${
                    isSelected ? "bg-indigo-50/80" : "hover:bg-slate-50"
                  }`}
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-xs font-mono text-slate-400 mt-0.5">{idx + 1}</span>
                    <div className="min-w-0">
                      <p
                        className={`text-xs font-semibold truncate ${
                          isSelected ? "text-indigo-700" : "text-slate-900"
                        }`}
                      >
                        {m.founder.founderName}
                      </p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {m.founder.role} at {m.founder.company}
                      </p>
                      <p className="text-[11px] text-indigo-600 truncate mt-0.5">
                        {m.reasons[0]}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="bg-emerald-50 text-emerald-700 border-emerald-200 text-[10px] shrink-0"
                  >
                    {m.score}%
                  </Badge>
                </button>
              );
            })}
          </div>

          <div className="md:col-span-7 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm space-y-5">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-slate-900">
                    {activeDossier.founder.founderName}
                  </h3>
                  <Badge className="bg-emerald-50 text-emerald-700 border-emerald-200 text-xs">
                    {activeDossier.score}% Match
                  </Badge>
                </div>
                <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
                  <span>
                    {activeDossier.founder.role} at{" "}
                    <strong className="text-slate-800">{activeDossier.founder.company}</strong>
                  </span>
                  <span>•</span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {activeDossier.founder.location}
                  </span>
                </p>

                <div className="flex flex-wrap gap-1.5 mt-3">
                  {activeDossier.reasons.map((r) => (
                    <span
                      key={r}
                      className="inline-flex items-center gap-1 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-[11px] font-medium text-indigo-700"
                    >
                      • {r}
                    </span>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={activeDossier.founder.website}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-slate-800 border border-slate-200 rounded-xl px-2.5 py-1.5"
                >
                  Site <ExternalLink className="w-3 h-3" />
                </a>
                <Button
                  size="sm"
                  onClick={() => onSelectCompose(activeDossier.founder.id)}
                  className="rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs"
                >
                  <Mail className="w-3.5 h-3.5 mr-1.5" />
                  Draft Cold Email
                </Button>
              </div>
            </div>

            <div className="space-y-1.5">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Why Reach Out Now (Grounded Hook)
              </h4>
              <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-xl p-3.5 leading-relaxed">
                {activeDossier.founder.hook}
              </p>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Experience & Company Context
              </h4>
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-slate-100 flex items-center justify-center shrink-0 mt-0.5">
                  <Building2 className="w-4 h-4 text-slate-600" />
                </div>
                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-900">
                    {activeDossier.founder.company} • {activeDossier.founder.stage} (
                    {activeDossier.founder.sector})
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed">
                    {activeDossier.founder.bio}
                  </p>
                  {activeDossier.founder.pastCompanies.length > 0 && (
                    <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
                      <Briefcase className="w-3.5 h-3.5 text-slate-400" />
                      Prior: {activeDossier.founder.pastCompanies.join(", ")}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {activeDossier.founder.almaMater.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                  Education
                </h4>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-amber-50 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4 text-amber-700" />
                  </div>
                  <p className="text-xs font-medium text-slate-800">
                    {activeDossier.founder.almaMater.join(" • ")}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}