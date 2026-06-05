import { useParams, Link } from "wouter";
import { useGetAttempt, getGetAttemptQueryKey } from "@workspace/api-client-react";
import { StudentLayout } from "@/components/layout/student-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckCircle2, XCircle, Trophy, RotateCcw, Home, BookOpen } from "lucide-react";

export default function QuizResult() {
  const { chapterId: rawChId, attemptId: rawAId } = useParams<{ chapterId: string; attemptId: string }>();
  const attemptId = parseInt(rawAId, 10);

  const { data: result, isLoading } = useGetAttempt(attemptId, {
    query: { enabled: !!attemptId, queryKey: getGetAttemptQueryKey(attemptId) }
  });

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
          <Skeleton className="h-40 rounded-xl"/>
          <Skeleton className="h-24 rounded-xl"/>
          {[1,2,3].map(i=><Skeleton key={i} className="h-28 rounded-xl"/>)}
        </div>
      </StudentLayout>
    );
  }

  if (!result) {
    return (
      <StudentLayout>
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <p className="text-muted-foreground">Result not found.</p>
          <Link href="/quiz"><Button className="mt-4">Back to Quizzes</Button></Link>
        </div>
      </StudentLayout>
    );
  }

  const passed = result.percentage >= 60;
  const grade = result.percentage >= 90 ? "Excellent" : result.percentage >= 75 ? "Good" : result.percentage >= 60 ? "Pass" : "Needs Improvement";

  return (
    <StudentLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <Card className={`p-8 text-center mb-6 ${passed ? "border-green-200 bg-green-50/50" : "border-red-200 bg-red-50/50"}`}>
          <div className={`w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4 ${passed ? "bg-green-100" : "bg-red-100"}`}>
            <Trophy className={`w-10 h-10 ${passed ? "text-green-600" : "text-red-500"}`}/>
          </div>
          <h1 className="text-3xl font-bold font-serif mb-1">{grade}!</h1>
          <p className="text-muted-foreground mb-4">
            {result.studentName} · {result.chapterName}
          </p>
          <div className="grid grid-cols-3 gap-4 max-w-xs mx-auto">
            <div>
              <p className="text-3xl font-bold">{result.score}/{result.total}</p>
              <p className="text-xs text-muted-foreground">Score</p>
            </div>
            <div>
              <p className={`text-3xl font-bold ${passed ? "text-green-600" : "text-red-500"}`}>{result.percentage.toFixed(1)}%</p>
              <p className="text-xs text-muted-foreground">Percentage</p>
            </div>
            <div>
              <p className={`text-3xl font-bold ${passed ? "text-green-600" : "text-red-500"}`}>{passed ? "Pass" : "Fail"}</p>
              <p className="text-xs text-muted-foreground">Result</p>
            </div>
          </div>
        </Card>

        <div className="flex gap-3 mb-8">
          <Link href={`/quiz/${rawChId}`} className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-retry">
              <RotateCcw className="w-4 h-4 mr-2"/> Try Again
            </Button>
          </Link>
          <Link href="/quiz" className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-chapters">
              <BookOpen className="w-4 h-4 mr-2"/> All Chapters
            </Button>
          </Link>
          <Link href="/" className="flex-1">
            <Button variant="outline" className="w-full" data-testid="button-home">
              <Home className="w-4 h-4 mr-2"/> Home
            </Button>
          </Link>
        </div>

        <div className="space-y-3">
          <h2 className="text-xl font-bold font-serif mb-4">Answer Review</h2>
          {result.answers.map((answer, i) => (
            <Card key={answer.questionId} className={`p-5 border-l-4 ${answer.isCorrect ? "border-l-green-500" : "border-l-red-500"}`} data-testid={`review-${answer.questionId}`}>
              <div className="flex items-start gap-3">
                <div className="shrink-0 mt-0.5">
                  {answer.isCorrect
                    ? <CheckCircle2 className="w-5 h-5 text-green-500"/>
                    : <XCircle className="w-5 h-5 text-red-500"/>}
                </div>
                <div className="flex-1">
                  <p className="font-medium mb-3">
                    <span className="text-muted-foreground text-sm mr-2">Q{i+1}.</span>
                    {answer.questionText}
                  </p>
                  <div className="space-y-2 text-sm">
                    <div className={`flex items-center gap-2 px-3 py-2 rounded-md ${answer.isCorrect ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
                      <span className="font-medium shrink-0">Your answer:</span>
                      <span>{answer.selectedOptionText}</span>
                      {answer.isCorrect ? <CheckCircle2 className="w-4 h-4 ml-auto shrink-0"/> : <XCircle className="w-4 h-4 ml-auto shrink-0"/>}
                    </div>
                    {!answer.isCorrect && (
                      <div className="flex items-center gap-2 px-3 py-2 rounded-md bg-green-50 text-green-700">
                        <span className="font-medium shrink-0">Correct answer:</span>
                        <span>{answer.correctOptionText}</span>
                        <CheckCircle2 className="w-4 h-4 ml-auto shrink-0"/>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </StudentLayout>
  );
}
