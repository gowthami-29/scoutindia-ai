import React, { useState } from "react";
import { Sparkles, UploadCloud, FileCheck2, X } from "lucide-react";
import { UserProfile } from "@/lib/engine";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

interface ProfileStepProps {
  userName: string;
  setUserName: (v: string) => void;
  userEmail: string;
  setUserEmail: (v: string) => void;
  schoolName: string;
  setSchoolName: (v: string) => void;
  weeklyGoal: number;
  setWeeklyGoal: (v: number) => void;
  excludedText: string;
  setExcludedText: (v: string) => void;
  rawResume: string;
  setRawResume: (v: string) => void;
  profile: UserProfile;
  onLoadSample: () => void;
  onFileUpload: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onExtract: () => void;
}

export default function ProfileStep({
  userName,
  setUserName,
  userEmail,
  setUserEmail,
  schoolName,
  setSchoolName,
  weeklyGoal,
  setWeeklyGoal,
  excludedText,
  setExcludedText,
  rawResume,
  setRawResume,
  profile,
  onLoadSample,
  onFileUpload,
  onExtract,
}: ProfileStepProps) {
  const [uploadedFileName, setUploadedFileName] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showRawEditor, setShowRawEditor] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFileName(file.name);
      setShowRawEditor(false);
    }
    onFileUpload(e);
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (!file) return;
    setUploadedFileName(file.name);
    setShowRawEditor(false);
    const syntheticEvent = {
      target: { files: e.dataTransfer.files },
    } as unknown as React.ChangeEvent<HTMLInputElement>;
    onFileUpload(syntheticEvent);
  };

  return (
    <div className="grid md:grid-cols-5 gap-6">
      <Card className="md:col-span-3 rounded-2xl shadow-sm">
        <CardHeader className="flex flex-row items-start justify-between space-y-0">
          <div>
            <CardTitle className="text-lg">Add Your Background</CardTitle>
            <CardDescription className="mt-1">
              Upload your CV and configure your sender details to rank Indian founders.
            </CardDescription>
          </div>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setUploadedFileName(null);
              setShowRawEditor(true);
              onLoadSample();
            }}
            className="text-xs text-indigo-600 bg-indigo-50 hover:bg-indigo-100"
          >
            Load Sample CV
          </Button>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="grid sm:grid-cols-2 gap-3.5">
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Your Name (Email Sign-off)</label>
              <Input
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="e.g. Gowthami Kanchi"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">
                Test Inbox Email (Sandbox)
              </label>
              <Input
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
          </div>

          <div className="grid sm:grid-cols-3 gap-3.5">
            <div className="sm:col-span-2 space-y-1">
              <label className="text-xs font-medium text-slate-600">
                School / College Name <span className="text-slate-400">(used in subject lines)</span>
              </label>
              <Input
                value={schoolName}
                onChange={(e) => setSchoolName(e.target.value)}
                placeholder="e.g. JNTUA Kalikiri or IIT Bombay"
              />
            </div>
            <div className="space-y-1">
              <label className="text-xs font-medium text-slate-600">Weekly Chat Goal</label>
              <Input
                type="number"
                min={1}
                max={50}
                value={weeklyGoal}
                onChange={(e) => setWeeklyGoal(Math.max(1, Number(e.target.value) || 5))}
              />
            </div>
          </div>

          {/* Mapped-Style Past Coffee Chats / Exclusion List */}
          <div className="space-y-1">
            <label className="text-xs font-medium text-slate-600">
              Past Coffee Chats / Exclusions{" "}
              <span className="text-slate-400">(comma-separated companies or founders to skip)</span>
            </label>
            <Input
              value={excludedText}
              onChange={(e) => setExcludedText(e.target.value)}
              placeholder="e.g. Razorpay, Zepto (won't appear in matches or drafts)"
              className="text-xs"
            />
          </div>

          <div className="space-y-2 pt-1">
            <label className="text-xs font-medium text-slate-600">Upload Resume (PDF or TXT)</label>

            {uploadedFileName ? (
              <div className="flex items-center justify-between rounded-xl border border-indigo-200 bg-indigo-50/60 px-4 py-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FileCheck2 className="w-5 h-5 text-indigo-600 shrink-0" />
                  <div className="truncate">
                    <p className="text-xs font-semibold text-slate-800 truncate">
                      {uploadedFileName}
                    </p>
                    <p className="text-[11px] text-indigo-600">Parsed & ready for matching</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setUploadedFileName(null);
                    setShowRawEditor(true);
                  }}
                  className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
                  title="Remove file"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <label
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
                className={`flex flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 py-5 text-center cursor-pointer transition ${
                  isDragging
                    ? "border-indigo-500 bg-indigo-50/60"
                    : "border-slate-200 bg-slate-50/70 hover:border-indigo-400 hover:bg-indigo-50/30"
                }`}
              >
                <div className="w-9 h-9 rounded-full bg-white border border-slate-200 flex items-center justify-center shadow-xs mb-2">
                  <UploadCloud className="w-4 h-4 text-indigo-600" />
                </div>
                <p className="text-xs font-semibold text-slate-700">
                  Click to upload or drag and drop your CV
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Supports .PDF, .TXT, or .MD (parsed locally in your browser)
                </p>
                <input
                  type="file"
                  accept=".txt,.md,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-500">
                {uploadedFileName
                  ? "CV text extracted automatically"
                  : "Or enter bio / CV manually"}
              </span>
              <button
                type="button"
                onClick={() => setShowRawEditor(!showRawEditor)}
                className="text-xs font-medium text-indigo-600 hover:underline"
              >
                {showRawEditor ? "Hide text editor" : "Edit raw text"}
              </button>
            </div>

            {(showRawEditor || !uploadedFileName) && (
              <Textarea
                rows={4}
                value={rawResume}
                onChange={(e) => setRawResume(e.target.value)}
                className="leading-relaxed text-xs"
                placeholder="Paste your resume, projects, education, and skills..."
              />
            )}
          </div>

          <Button
            onClick={onExtract}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl h-10"
          >
            <Sparkles className="w-4 h-4 mr-2" />
            Extract Signals & Rank Indian Founders
          </Button>
        </CardContent>
      </Card>

      <Card className="md:col-span-2 rounded-2xl shadow-sm h-fit">
        <CardHeader>
          <CardTitle className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Extracted Matching Facts
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {profile.skills.length === 0 && !profile.highlightProject ? (
            <div className="rounded-xl border border-dashed border-slate-200 bg-slate-50/70 p-6 text-center space-y-1.5">
              <p className="text-xs font-medium text-slate-600">No CV signals extracted yet</p>
              <p className="text-[11px] text-slate-400">
                Upload your PDF/TXT resume on the left or click <strong>Load Sample CV</strong> to
                preview extracted facts.
              </p>
            </div>
          ) : (
            <>
              <div>
                <p className="text-xs text-slate-500 mb-1.5">Education & Network</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.education.map((e) => (
                    <Badge
                      key={e}
                      variant="outline"
                      className="bg-amber-50 text-amber-800 border-amber-200 rounded-full"
                    >
                      {e}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-1.5">Skills & Stack</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <Badge
                      key={s}
                      variant="outline"
                      className="bg-indigo-50 text-indigo-700 border-indigo-200 rounded-full"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-1.5">Target Sectors</p>
                <div className="flex flex-wrap gap-1.5">
                  {profile.interests.map((i) => (
                    <Badge
                      key={i}
                      variant="outline"
                      className="bg-emerald-50 text-emerald-700 border-emerald-200 rounded-full"
                    >
                      {i}
                    </Badge>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 mb-1.5">Key Proof-of-Work Hook</p>
                <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                  {profile.highlightProject}
                </p>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}