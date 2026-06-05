import { ReactNode } from "react";
import { Link } from "wouter";
import { BookOpen } from "lucide-react";

interface StudentLayoutProps {
  children: ReactNode;
}

export function StudentLayout({ children }: StudentLayoutProps) {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="bg-card border-b border-border sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded-full bg-secondary text-secondary-foreground flex items-center justify-center font-bold transition-transform group-hover:scale-105">
              Q
            </div>
            <span className="font-bold text-lg font-serif">QuizGen</span>
          </Link>
          <nav>
            <Link 
              href="/quiz" 
              className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center gap-2"
            >
              <BookOpen className="w-4 h-4" />
              All Quizzes
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1 flex flex-col">
        {children}
      </main>
    </div>
  );
}
