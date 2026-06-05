import { useGetOverviewStats, getGetOverviewStatsQueryKey, useListChapters, getListChaptersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, FileQuestion, Users, Trophy, Plus, ArrowRight } from "lucide-react";
import { format } from "date-fns";

export default function AdminDashboard() {
  const { data: stats, isLoading: statsLoading } = useGetOverviewStats({
    query: { queryKey: getGetOverviewStatsQueryKey() }
  });

  const { data: chapters, isLoading: chaptersLoading } = useListChapters({
    query: { queryKey: getListChaptersQueryKey() }
  });

  return (
    <AdminLayout>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif text-foreground">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Overview of your quiz content and student performance.</p>
        </div>
        <Link href="/admin/chapters/new">
          <Button data-testid="button-create-chapter">
            <Plus className="w-4 h-4 mr-2" />
            New Chapter
          </Button>
        </Link>
      </div>

      {statsLoading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-32 w-full rounded-xl" />)}
        </div>
      ) : stats ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4 mb-8">
          <StatCard title="Total Chapters" value={stats.totalChapters} icon={BookOpen} testId="stat-chapters" />
          <StatCard title="Total Questions" value={stats.totalQuestions} icon={FileQuestion} testId="stat-questions" />
          <StatCard title="Total Attempts" value={stats.totalAttempts} icon={Users} testId="stat-attempts" />
          <StatCard title="Average Score" value={`${stats.averageScore.toFixed(1)}%`} icon={Trophy} testId="stat-score" />
        </div>
      ) : null}

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold font-serif">Recent Chapters</h2>
          <Link href="/admin/chapters" className="text-sm font-medium text-primary hover:underline flex items-center">
            View all <ArrowRight className="w-4 h-4 ml-1" />
          </Link>
        </div>

        {chaptersLoading ? (
          <div className="space-y-3">
            {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
          </div>
        ) : chapters && chapters.length > 0 ? (
          <div className="grid gap-4">
            {chapters.slice(0, 5).map(chapter => (
              <Card key={chapter.id} className="overflow-hidden transition-all hover:border-primary/50" data-testid={`card-chapter-${chapter.id}`}>
                <div className="flex flex-col sm:flex-row sm:items-center p-6 gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-bold truncate">{chapter.name}</h3>
                      <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-muted text-muted-foreground border border-border">
                        {chapter.questionCount} questions
                      </span>
                    </div>
                    {chapter.description && (
                      <p className="text-sm text-muted-foreground truncate">{chapter.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground sm:ml-auto whitespace-nowrap">
                    <span>Created {format(new Date(chapter.createdAt), "MMM d, yyyy")}</span>
                    <Link href={`/admin/chapters/${chapter.id}`}>
                      <Button variant="secondary" size="sm" data-testid={`button-manage-${chapter.id}`}>
                        Manage
                      </Button>
                    </Link>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-12 text-center border-dashed">
            <div className="mx-auto w-12 h-12 rounded-full bg-muted flex items-center justify-center mb-4">
              <BookOpen className="w-6 h-6 text-muted-foreground" />
            </div>
            <h3 className="text-lg font-medium mb-2">No chapters yet</h3>
            <p className="text-muted-foreground mb-6">Create your first chapter to start adding questions.</p>
            <Link href="/admin/chapters/new">
              <Button>Create Chapter</Button>
            </Link>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
}

function StatCard({ title, value, icon: Icon, testId }: { title: string, value: string | number, icon: any, testId: string }) {
  return (
    <Card data-testid={testId}>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
      </CardContent>
    </Card>
  );
}
