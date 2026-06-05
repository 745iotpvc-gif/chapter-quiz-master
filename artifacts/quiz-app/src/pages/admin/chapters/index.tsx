import { useListChapters, getListChaptersQueryKey, useDeleteChapter } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { BookOpen, Plus, Trash2, Settings, Upload } from "lucide-react";
import { format } from "date-fns";

export default function AdminChapters() {
  const { data: chapters, isLoading } = useListChapters({ query: { queryKey: getListChaptersQueryKey() } });
  const deleteChapter = useDeleteChapter();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  function handleDelete(id: number, name: string) {
    if (!confirm(`Delete chapter "${name}" and all its questions?`)) return;
    deleteChapter.mutate({ id }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getListChaptersQueryKey() });
        toast({ title: "Chapter deleted", description: `"${name}" has been removed.` });
      },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to delete chapter." }),
    });
  }

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif">Chapters</h1>
          <p className="text-muted-foreground mt-1">Manage all your quiz chapters and questions.</p>
        </div>
        <Link href="/admin/chapters/new">
          <Button data-testid="button-new-chapter">
            <Plus className="w-4 h-4 mr-2" /> New Chapter
          </Button>
        </Link>
      </div>

      {isLoading ? (
        <div className="space-y-4">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 rounded-xl" />)}
        </div>
      ) : chapters && chapters.length > 0 ? (
        <div className="space-y-3">
          {chapters.map(chapter => (
            <Card key={chapter.id} className="p-5 flex flex-col sm:flex-row sm:items-center gap-4" data-testid={`card-chapter-${chapter.id}`}>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3 mb-1">
                  <h3 className="font-bold text-lg truncate">{chapter.name}</h3>
                  <span className="shrink-0 text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                    {chapter.questionCount} {chapter.questionCount === 1 ? "question" : "questions"}
                  </span>
                </div>
                {chapter.description && <p className="text-sm text-muted-foreground truncate">{chapter.description}</p>}
                <p className="text-xs text-muted-foreground mt-1">Created {format(new Date(chapter.createdAt), "MMM d, yyyy")}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Link href={`/admin/chapters/${chapter.id}/import`}>
                  <Button variant="outline" size="sm" data-testid={`button-import-${chapter.id}`}>
                    <Upload className="w-4 h-4 mr-1" /> Import
                  </Button>
                </Link>
                <Link href={`/admin/chapters/${chapter.id}`}>
                  <Button variant="outline" size="sm" data-testid={`button-manage-${chapter.id}`}>
                    <Settings className="w-4 h-4 mr-1" /> Manage
                  </Button>
                </Link>
                <Button
                  variant="outline" size="sm"
                  className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                  onClick={() => handleDelete(chapter.id, chapter.name)}
                  disabled={deleteChapter.isPending}
                  data-testid={`button-delete-${chapter.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-16 text-center border-dashed">
          <div className="mx-auto w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
            <BookOpen className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No chapters yet</h3>
          <p className="text-muted-foreground mb-6">Create your first chapter to start adding quiz questions.</p>
          <Link href="/admin/chapters/new"><Button>Create First Chapter</Button></Link>
        </Card>
      )}
    </AdminLayout>
  );
}
