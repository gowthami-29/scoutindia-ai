import React from "react";
import { FileText, Sparkles, Mail, CheckCircle2, ShieldCheck, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

export type TabId = "profile" | "matches" | "compose" | "tracker";

interface SidebarProps {
  activeTab: TabId;
  setActiveTab: (tab: TabId) => void;
  matchCount: number;
  trackerCount: number;
  userName: string;
  onLogout: () => void;
}

export default function Sidebar({
  activeTab,
  setActiveTab,
  matchCount,
  trackerCount,
  userName,
  onLogout,
}: SidebarProps) {
  const navItems = [
    { id: "profile", label: "Your Background", icon: FileText },
    { id: "matches", label: "Ranked Founders", badge: matchCount, icon: Sparkles },
    { id: "compose", label: "Review & Send", icon: Mail },
    { id: "tracker", label: "Outreach Tracker", badge: trackerCount, icon: CheckCircle2 },
  ] as const;

  return (
    <aside className="w-full md:w-64 md:sticky md:top-0 md:h-screen md:overflow-y-auto shrink-0 border-b md:border-b-0 md:border-r border-slate-200 bg-white p-4 flex flex-col justify-between">
      <div>
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-100 flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
            S
          </div>
          <div>
            <h1 className="text-base font-bold tracking-tight text-slate-900">ScoutIndia AI</h1>
            <p className="text-[11px] text-slate-500">Indian Startup Outreach</p>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 flex md:flex-col gap-1.5 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <Button
                key={item.id}
                variant={active ? "secondary" : "ghost"}
                onClick={() => setActiveTab(item.id)}
                className={`w-full justify-between px-3.5 py-2.5 h-auto rounded-xl text-sm font-medium whitespace-nowrap ${
                  active
                    ? "bg-indigo-50 text-indigo-700 hover:bg-indigo-100"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${active ? "text-indigo-600" : "text-slate-400"}`} />
                  <span>{item.label}</span>
                </span>
                {"badge" in item && (
                  <Badge
                    variant={active ? "default" : "secondary"}
                    className={`ml-2 rounded-full px-2 py-0 text-xs ${
                      active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {item.badge}
                  </Badge>
                )}
              </Button>
            );
          })}
        </nav>
      </div>

      {/* Bottom Sandbox, User Info & Sign Out */}
      <div className="p-4 border-t border-slate-100 space-y-3">
        <div className="hidden md:block bg-emerald-50 border border-emerald-200 rounded-xl p-3 space-y-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-800">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            Safe Sandbox Active
          </div>
          <p className="text-[11px] text-emerald-700 leading-snug">
            Test emails route to Ethereal preview only. Real founders are never emailed.
          </p>
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-7 h-7 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs font-bold shrink-0">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="truncate">
              <p className="text-xs font-medium text-slate-800 truncate">{userName}</p>
              <p className="text-[11px] text-slate-400">Candidate Workspace</p>
            </div>
          </div>

          <Button
            variant="ghost"
            size="sm"
            onClick={onLogout}
            title="Sign Out"
            className="text-xs text-slate-500 hover:text-red-600 px-2 shrink-0"
          >
            <LogOut className="w-3.5 h-3.5 mr-1" />
            Exit
          </Button>
        </div>
      </div>
    </aside>
  );
}