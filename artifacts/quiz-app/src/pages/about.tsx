import { Link } from "wouter";
import { ArrowLeft, Code2, BookOpen, GraduationCap, Github, Mail, Layers } from "lucide-react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const skills = [
  "React", "TypeScript", "Node.js", "Express",
  "PostgreSQL", "Drizzle ORM", "Tailwind CSS", "Vite",
];

const features = [
  { icon: GraduationCap, title: "Teacher Admin Panel", desc: "Create chapters, manage questions, bulk JSON import, and view attempt stats." },
  { icon: BookOpen, title: "Student Quiz Portal", desc: "Browse chapters, take randomized quizzes, and see instant graded results." },
  { icon: Layers, title: "Full-Stack Architecture", desc: "React + Vite frontend, Express API, PostgreSQL with Drizzle ORM." },
];

export default function About() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 rounded bg-primary text-primary-foreground flex items-center justify-center font-bold transition-transform group-hover:scale-105">
              Q
            </div>
            <span className="font-bold text-lg font-serif">QuizGen</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" /> Back to Home
            </Button>
          </Link>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-14 space-y-16">
        <section className="flex flex-col md:flex-row items-center gap-10">
          <div className="shrink-0">
            <div className="w-44 h-44 rounded-full overflow-hidden border-4 border-primary/20 shadow-lg">
              <img
                src="/nakul.jpg"
                alt="Nakul Ketkar"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div>
            <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-2">Developer</p>
            <h1 className="text-4xl font-bold font-serif mb-3">Nakul Ketkar</h1>
            <p className="text-muted-foreground text-lg leading-relaxed mb-5">
              A passionate full-stack developer who built the Chapter-wise Quiz Generator & Evaluator —
              a purposeful tool that helps teachers create structured lessons and empowers students
              to master them through instant-feedback quizzes.
            </p>
            <div className="flex flex-wrap gap-3">
              <a href="mailto:nakul@example.com">
                <Button variant="outline" size="sm">
                  <Mail className="w-4 h-4 mr-2" /> Contact
                </Button>
              </a>
              <a href="https://github.com" target="_blank" rel="noopener noreferrer">
                <Button variant="outline" size="sm">
                  <Github className="w-4 h-4 mr-2" /> GitHub
                </Button>
              </a>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold font-serif mb-6">About This Project</h2>
          <div className="grid md:grid-cols-3 gap-4">
            {features.map(({ icon: Icon, title, desc }) => (
              <Card key={title} className="p-6">
                <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="font-bold mb-1">{title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
              </Card>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-2xl font-bold font-serif mb-6 flex items-center gap-2">
            <Code2 className="w-6 h-6 text-primary" /> Tech Stack
          </h2>
          <div className="flex flex-wrap gap-3">
            {skills.map(skill => (
              <span
                key={skill}
                className="px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-semibold border border-primary/20"
              >
                {skill}
              </span>
            ))}
          </div>
        </section>

        <section className="border-t border-border pt-10 text-center text-muted-foreground text-sm">
          <p>Built with ❤️ by <span className="font-semibold text-foreground">Nakul Ketkar</span> · {new Date().getFullYear()}</p>
        </section>
      </main>
    </div>
  );
}
