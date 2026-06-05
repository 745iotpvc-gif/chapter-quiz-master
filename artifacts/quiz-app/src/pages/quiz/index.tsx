import { useListChapters, getListChaptersQueryKey } from "@workspace/api-client-react";
import { Link } from "wouter";
import { StudentLayout } from "@/components/layout/student-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { BookOpen, ArrowRight, FileQuestion } from "lucide-react";

export default function QuizHome() {
  const { data: chapters, isLoading } = useListChapters({ query: { queryKey: getListChaptersQueryKey() } });

  return (
    <StudentLayout>
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold font-serif mb-3">Choose a Chapter</h1>
          <p className="text-muted-foreground">Select a chapter below to start your quiz. Questions are randomized each time.</p>
        </div>

        {isLoading ? (
          <div className="space-y-4">{[1,2,3].map(i=><Skeleton key={i} className="h-24 rounded-xl"/>)}</div>
        ) : chapters && chapters.length > 0 ? (
          <div className="space-y-3">
            {chapters.map(chapter => (
              <Card key={chapter.id} className="p-5 flex items-center justify-between gap-4 transition-all hover:border-primary/50 hover:shadow-sm" data-testid={`card-chapter-${chapter.id}`}>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 text-primary flex items-center justify-center shrink-0">
                    <BookOpen className="w-6 h-6"/>
                  </div>
                  <div>
                    <h3 className="font-bold text-lg">{chapter.name}</h3>
                    {chapter.description && <p className="text-sm text-muted-foreground">{chapter.description}</p>}
                    <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                      <FileQuestion className="w-3 h-3"/>{chapter.questionCount} questions
                    </p>
                  </div>
                </div>
                {chapter.questionCount > 0 ? (
                  <Link href={`/quiz/${chapter.id}`}>
                    <Button data-testid={`button-start-${chapter.id}`}>
                      Start Quiz <ArrowRight className="w-4 h-4 ml-2"/>
                    </Button>
                  </Link>
                ) : (
                  <Button disabled variant="outline">No Questions</Button>
                )}
              </Card>
            ))}
          </div>
        ) : (
          <Card className="p-16 text-center border-dashed">
            <div className="mx-auto w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
              <BookOpen className="w-7 h-7 text-muted-foreground"/>
            </div>
            <h3 className="text-lg font-semibold mb-2">No chapters available</h3>
            <p className="text-muted-foreground">Ask your teacher to create some chapters first.</p>
          </Card>
        )}
      </div>
    </StudentLayout>
  );
}
