import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetQuiz, getGetQuizQueryKey, useSubmitAttempt } from "@workspace/api-client-react";
import { StudentLayout } from "@/components/layout/student-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2, Loader2, User } from "lucide-react";

export default function TakeQuiz() {
  const { chapterId: rawId } = useParams<{ chapterId: string }>();
  const chapterId = parseInt(rawId, 10);
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const [studentName, setStudentName] = useState("");
  const [started, setStarted] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const { data: quiz, isLoading } = useGetQuiz(chapterId, { query: { enabled: !!chapterId, queryKey: getGetQuizQueryKey(chapterId) } });
  const submitAttempt = useSubmitAttempt();

  function handleStart() {
    if (!studentName.trim()) { toast({ variant: "destructive", title: "Name required", description: "Please enter your name to start." }); return; }
    setStarted(true);
  }

  function selectAnswer(questionId: number, optionId: number) {
    setAnswers(prev => ({ ...prev, [questionId]: optionId }));
  }

  function handleSubmit() {
    if (!quiz) return;
    const unanswered = quiz.questions.filter(q => !answers[q.id]);
    if (unanswered.length > 0) {
      toast({ variant: "destructive", title: "Unanswered questions", description: `Please answer all ${quiz.questions.length} questions before submitting.` });
      return;
    }

    const answersPayload = quiz.questions.map(q => ({ questionId: q.id, selectedOptionId: answers[q.id] }));
    submitAttempt.mutate({
      data: { chapterId, studentName: studentName.trim(), answers: answersPayload }
    }, {
      onSuccess: (result) => {
        setLocation(`/quiz/${chapterId}/result/${result.id}`);
      },
      onError: () => toast({ variant: "destructive", title: "Submission failed", description: "Please try again." }),
    });
  }

  if (isLoading) {
    return (
      <StudentLayout>
        <div className="max-w-2xl mx-auto px-4 py-10 space-y-4">
          <Skeleton className="h-8 w-64"/>
          <Skeleton className="h-48 rounded-xl"/>
        </div>
      </StudentLayout>
    );
  }

  if (!quiz || quiz.questions.length === 0) {
    return (
      <StudentLayout>
        <div className="max-w-2xl mx-auto px-4 py-10 text-center">
          <h2 className="text-xl font-bold mb-2">No questions available</h2>
          <p className="text-muted-foreground mb-4">This chapter doesn't have any questions yet.</p>
          <Button variant="outline" onClick={() => setLocation("/quiz")}>
            <ArrowLeft className="w-4 h-4 mr-2"/> Back to chapters
          </Button>
        </div>
      </StudentLayout>
    );
  }

  if (!started) {
    return (
      <StudentLayout>
        <div className="max-w-md mx-auto px-4 py-10">
          <Button variant="ghost" size="sm" onClick={() => setLocation("/quiz")} className="mb-6 text-muted-foreground">
            <ArrowLeft className="w-4 h-4 mr-2"/> All Chapters
          </Button>
          <Card className="p-8">
            <div className="text-center mb-8">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <User className="w-8 h-8 text-primary"/>
              </div>
              <h1 className="text-2xl font-bold font-serif mb-1">{quiz.chapterName}</h1>
              <p className="text-muted-foreground">{quiz.questions.length} questions · Randomized order</p>
            </div>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Your Name</label>
                <Input
                  placeholder="Enter your name..."
                  value={studentName}
                  onChange={e => setStudentName(e.target.value)}
                  onKeyDown={e => e.key === "Enter" && handleStart()}
                  data-testid="input-student-name"
                />
              </div>
              <Button className="w-full" onClick={handleStart} data-testid="button-start-quiz">
                Start Quiz <ArrowRight className="w-4 h-4 ml-2"/>
              </Button>
            </div>
          </Card>
        </div>
      </StudentLayout>
    );
  }

  const question = quiz.questions[currentIndex];
  const answeredCount = Object.keys(answers).length;
  const progress = (answeredCount / quiz.questions.length) * 100;
  const isLast = currentIndex === quiz.questions.length - 1;
  const selectedOption = answers[question.id];

  return (
    <StudentLayout>
      <div className="max-w-2xl mx-auto px-4 py-8">
        <div className="mb-6">
          <div className="flex items-center justify-between text-sm text-muted-foreground mb-2">
            <span>{quiz.chapterName}</span>
            <span>{answeredCount}/{quiz.questions.length} answered</span>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-quiz"/>
        </div>

        <div className="mb-4">
          <div className="flex gap-2 flex-wrap">
            {quiz.questions.map((q, i) => (
              <button
                key={q.id}
                onClick={() => setCurrentIndex(i)}
                className={`w-9 h-9 rounded-full text-sm font-medium transition-colors ${
                  i === currentIndex ? "bg-primary text-primary-foreground" :
                  answers[q.id] ? "bg-primary/20 text-primary" :
                  "bg-muted text-muted-foreground hover:bg-muted/80"
                }`}
                data-testid={`nav-q-${i}`}
              >{i + 1}</button>
            ))}
          </div>
        </div>

        <Card className="p-6 mb-4">
          <p className="text-xs font-medium text-muted-foreground mb-3">Question {currentIndex + 1} of {quiz.questions.length}</p>
          <h2 className="text-lg font-semibold mb-6" data-testid="text-question">{question.questionText}</h2>
          <div className="space-y-3">
            {question.options.map((opt, i) => (
              <button
                key={opt.id}
                onClick={() => selectAnswer(question.id, opt.id)}
                className={`w-full text-left px-4 py-3 rounded-lg border text-sm font-medium transition-all ${
                  selectedOption === opt.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border hover:border-primary/50 hover:bg-muted/50"
                }`}
                data-testid={`option-${opt.id}`}
              >
                <span className="font-bold mr-3 text-muted-foreground">{String.fromCharCode(65 + i)}.</span>
                {opt.optionText}
              </button>
            ))}
          </div>
        </Card>

        <div className="flex justify-between">
          <Button variant="outline" onClick={() => setCurrentIndex(i => Math.max(0, i - 1))} disabled={currentIndex === 0} data-testid="button-prev">
            <ArrowLeft className="w-4 h-4 mr-2"/> Previous
          </Button>
          {isLast ? (
            <Button onClick={handleSubmit} disabled={submitAttempt.isPending} data-testid="button-submit">
              {submitAttempt.isPending
                ? <><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Submitting...</>
                : <><CheckCircle2 className="w-4 h-4 mr-2"/>Submit Quiz</>
              }
            </Button>
          ) : (
            <Button onClick={() => setCurrentIndex(i => i + 1)} data-testid="button-next">
              Next <ArrowRight className="w-4 h-4 ml-2"/>
            </Button>
          )}
        </div>
      </div>
    </StudentLayout>
  );
}
