import React from "react";
import { RankedMatch } from "@/lib/engine";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from "@/components/ui/sheet";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

interface FounderDrawerProps {
  match: RankedMatch | null;
  onClose: () => void;
  onCompose: (founderId: string) => void;
}

export default function FounderDrawer({ match, onClose, onCompose }: FounderDrawerProps) {
  return (
    <Sheet open={!!match} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="w-full sm:max-w-md overflow-y-auto space-y-5 p-6">
        {match && (
          <>
            <SheetHeader className="border-b border-slate-100 pb-4 text-left p-0">
              <Badge variant="secondary" className="w-fit text-indigo-600 bg-indigo-50">
                {match.founder.sector}
              </Badge>
              <SheetTitle className="text-xl font-bold pt-1">
                {match.founder.founderName}
              </SheetTitle>
              <SheetDescription>
                {match.founder.role} at {match.founder.company} ({match.founder.location})
              </SheetDescription>
            </SheetHeader>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Background
              </h4>
              <p className="text-sm text-slate-700 leading-relaxed">{match.founder.bio}</p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400 mb-1">Alma Mater</p>
                <p className="font-medium text-slate-800">{match.founder.almaMater.join(", ")}</p>
              </div>
              <div className="bg-slate-50 p-3 rounded-xl border border-slate-200">
                <p className="text-slate-400 mb-1">Past Companies</p>
                <p className="font-medium text-slate-800">{match.founder.pastCompanies.join(", ")}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Why You Match ({match.score}%)
              </h4>
              <ul className="space-y-1.5">
                {match.reasons.map((r) => (
                  <li key={r} className="text-xs bg-indigo-50 text-indigo-800 px-3 py-2 rounded-lg">
                    ✦ {r}
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Email Pattern Discovery
              </h4>
              <div className="bg-slate-900 text-slate-100 p-3.5 rounded-xl text-xs font-mono space-y-1">
                {match.permutations.map((perm, i) => (
                  <div key={perm} className="flex justify-between">
                    <span>{perm}</span>
                    <span className={i === 0 ? "text-emerald-400" : "text-slate-500"}>
                      {i === 0 ? "Primary Pattern" : "Candidate"}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            <Button
              onClick={() => onCompose(match.founder.id)}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl"
            >
              Compose Personalized Email →
            </Button>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}