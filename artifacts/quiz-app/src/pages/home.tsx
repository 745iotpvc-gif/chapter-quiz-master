import { Link } from "wouter";
import { BookOpen, Edit3, ArrowRight, Info } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Home() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center font-bold">
              Q
            </div>
            <span className="font-bold text-xl font-serif">QuizGen</span>
          </div>
          <Link href="/about">
            <Button variant="ghost" size="sm" className="text-muted-foreground hover:text-foreground">
              <Info className="w-4 h-4 mr-2" /> About
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-6">
        <div className="max-w-3xl w-full">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold font-serif text-foreground mb-4">
              Chapter-wise Quiz Generator & Evaluator
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              A purposeful tool for teachers to create lessons and for students to master them through instant-feedback quizzes.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6 max-w-2xl mx-auto">
            <Link href="/admin" className="group block h-full" data-testid="link-teacher-portal">
              <div className="bg-card border border-border rounded-xl p-8 h-full transition-all duration-300 hover:border-primary hover:shadow-lg flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Edit3 className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Teacher Portal</h2>
                <p className="text-muted-foreground mb-8">
                  Create chapters, manage questions, import content, and review student performance.
                </p>
                <div className="mt-auto flex items-center text-primary font-medium group-hover:gap-2 transition-all">
                  Go to Dashboard <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>

            <Link href="/quiz" className="group block h-full" data-testid="link-student-portal">
              <div className="bg-card border border-border rounded-xl p-8 h-full transition-all duration-300 hover:border-secondary hover:shadow-lg flex flex-col items-center text-center">
                <div className="w-16 h-16 rounded-2xl bg-secondary/10 text-secondary-foreground flex items-center justify-center mb-6 group-hover:scale-110 transition-transform bg-secondary">
                  <BookOpen className="w-8 h-8 text-secondary-foreground" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Student Portal</h2>
                <p className="text-muted-foreground mb-8">
                  Browse available chapters, take randomized quizzes, and get instant feedback on your answers.
                </p>
                <div className="mt-auto flex items-center text-secondary font-medium group-hover:gap-2 transition-all">
                  Browse Quizzes <ArrowRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
