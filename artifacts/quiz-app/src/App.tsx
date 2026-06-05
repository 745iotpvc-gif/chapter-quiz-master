import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/not-found";
import Home from "@/pages/home";
import About from "@/pages/about";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminChapters from "@/pages/admin/chapters/index";
import NewChapter from "@/pages/admin/chapters/new";
import ImportQuestions from "@/pages/admin/chapters/import";
import ChapterDetail from "@/pages/admin/chapters/detail";
import AdminAttempts from "@/pages/admin/attempts";
import QuizHome from "@/pages/quiz/index";
import TakeQuiz from "@/pages/quiz/take";
import QuizResult from "@/pages/quiz/result";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/about" component={About} />

      {/* Admin routes */}
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/chapters" component={AdminChapters} />
      <Route path="/admin/chapters/new" component={NewChapter} />
      <Route path="/admin/chapters/:id/import" component={ImportQuestions} />
      <Route path="/admin/chapters/:id" component={ChapterDetail} />
      <Route path="/admin/attempts" component={AdminAttempts} />

      {/* Student quiz routes */}
      <Route path="/quiz" component={QuizHome} />
      <Route path="/quiz/:chapterId/result/:attemptId" component={QuizResult} />
      <Route path="/quiz/:chapterId" component={TakeQuiz} />

      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
          <Router />
        </WouterRouter>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
