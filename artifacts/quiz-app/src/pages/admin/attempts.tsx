import { useState } from "react";
import { useListAttempts, getListAttemptsQueryKey, useListChapters, getListChaptersQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trophy, Users, TrendingUp, Filter } from "lucide-react";
import { format } from "date-fns";

export default function AdminAttempts() {
  const [chapterFilter, setChapterFilter] = useState<string>("all");

  const { data: chapters } = useListChapters({ query: { queryKey: getListChaptersQueryKey() } });
  const params = chapterFilter !== "all" ? { chapterId: parseInt(chapterFilter, 10) } : {};
  const { data: attempts, isLoading } = useListAttempts(params, {
    query: { queryKey: getListAttemptsQueryKey(params) }
  });

  const passCount = attempts?.filter(a => a.percentage >= 60).length ?? 0;
  const failCount = (attempts?.length ?? 0) - passCount;
  const avgPct = attempts && attempts.length > 0
    ? (attempts.reduce((s, a) => s + a.percentage, 0) / attempts.length).toFixed(1)
    : "0.0";

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif">Attempts</h1>
          <p className="text-muted-foreground mt-1">Review all student quiz submissions.</p>
        </div>
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground"/>
          <Select value={chapterFilter} onValueChange={setChapterFilter}>
            <SelectTrigger className="w-52" data-testid="select-chapter-filter">
              <SelectValue placeholder="All chapters"/>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Chapters</SelectItem>
              {chapters?.map(ch => (
                <SelectItem key={ch.id} value={String(ch.id)}>{ch.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {attempts && attempts.length > 0 && (
        <div className="grid grid-cols-3 gap-4 mb-6">
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-1"><Users className="w-4 h-4 text-muted-foreground"/><span className="text-xs text-muted-foreground">Total</span></div>
            <p className="text-2xl font-bold" data-testid="stat-total">{attempts.length}</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-1"><TrendingUp className="w-4 h-4 text-muted-foreground"/><span className="text-xs text-muted-foreground">Avg Score</span></div>
            <p className="text-2xl font-bold" data-testid="stat-avg">{avgPct}%</p>
          </Card>
          <Card className="p-4">
            <div className="flex items-center gap-2 mb-1"><Trophy className="w-4 h-4 text-muted-foreground"/><span className="text-xs text-muted-foreground">Pass Rate</span></div>
            <p className="text-2xl font-bold" data-testid="stat-pass">{attempts.length ? Math.round((passCount / attempts.length)*100) : 0}%</p>
          </Card>
        </div>
      )}

      {isLoading ? (
        <div className="space-y-3">{[1,2,3,4,5].map(i=><Skeleton key={i} className="h-20 rounded-xl"/>)}</div>
      ) : attempts && attempts.length > 0 ? (
        <div className="space-y-2">
          {attempts.map(attempt => {
            const passed = attempt.percentage >= 60;
            return (
              <Card key={attempt.id} className="px-5 py-4 flex flex-col sm:flex-row sm:items-center gap-3" data-testid={`row-attempt-${attempt.id}`}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="font-semibold">{attempt.studentName}</span>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${passed ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}>
                      {passed ? "Pass" : "Fail"}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">{attempt.chapterName}</p>
                </div>
                <div className="flex items-center gap-6 text-sm shrink-0">
                  <div className="text-center">
                    <p className="font-bold text-lg">{attempt.score}/{attempt.total}</p>
                    <p className="text-xs text-muted-foreground">Score</p>
                  </div>
                  <div className="text-center">
                    <p className={`font-bold text-lg ${passed ? "text-green-600" : "text-red-500"}`}>{attempt.percentage.toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">Percentage</p>
                  </div>
                  <div className="text-right hidden sm:block">
                    <p className="text-xs text-muted-foreground">{format(new Date(attempt.createdAt), "MMM d, yyyy")}</p>
                    <p className="text-xs text-muted-foreground">{format(new Date(attempt.createdAt), "h:mm a")}</p>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <Card className="p-16 text-center border-dashed">
          <div className="mx-auto w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-muted-foreground"/>
          </div>
          <h3 className="text-lg font-semibold mb-2">No attempts yet</h3>
          <p className="text-muted-foreground">Students haven't taken any quizzes yet.</p>
        </Card>
      )}
    </AdminLayout>
  );
}
