import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useImportQuestions, useGetChapter, getGetChapterQueryKey, getListChaptersQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Upload, CheckCircle2, Loader2, FileJson } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

const EXAMPLE_JSON = `{
  "questions": [
    {
      "question": "What is Python?",
      "options": ["A programming language", "A web browser", "An operating system", "A database"],
      "answer": "A programming language"
    },
    {
      "question": "Which symbol is used for comments in Python?",
      "options": ["//", "#", "/*", "@"],
      "answer": "#"
    }
  ]
}`;

export default function ImportQuestions() {
  const { id } = useParams<{ id: string }>();
  const chapterId = parseInt(id, 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [jsonText, setJsonText] = useState("");
  const [imported, setImported] = useState<number | null>(null);

  const { data: chapter } = useGetChapter(chapterId, { query: { enabled: !!chapterId, queryKey: getGetChapterQueryKey(chapterId) } });
  const importQuestions = useImportQuestions();

  function handleImport() {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      toast({ variant: "destructive", title: "Invalid JSON", description: "Please check your JSON format." });
      return;
    }

    importQuestions.mutate({ id: chapterId, data: parsed as any }, {
      onSuccess: (result) => {
        setImported(result.imported);
        queryClient.invalidateQueries({ queryKey: getGetChapterQueryKey(chapterId) });
        queryClient.invalidateQueries({ queryKey: getListChaptersQueryKey() });
        toast({ title: "Import successful", description: `${result.imported} questions imported.` });
      },
      onError: (err: any) => {
        toast({ variant: "destructive", title: "Import failed", description: err?.data?.error ?? "Failed to import questions." });
      },
    });
  }

  function loadExample() {
    setJsonText(EXAMPLE_JSON);
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href={`/admin/chapters/${chapterId}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center mb-4">
          <ArrowLeft className="w-4 h-4 mr-1"/> Back to Chapter
        </Link>
        <h1 className="text-3xl font-bold font-serif">Import Questions</h1>
        {chapter ? (
          <p className="text-muted-foreground mt-1">Adding questions to <strong>{chapter.name}</strong></p>
        ) : (
          <Skeleton className="h-5 w-48 mt-1"/>
        )}
      </div>

      <div className="grid md:grid-cols-2 gap-6 max-w-4xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><FileJson className="w-5 h-5"/>JSON Format</CardTitle>
            <CardDescription>Paste your questions in this format. The answer must exactly match one of the options.</CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-muted rounded-lg p-4 text-xs font-mono overflow-auto whitespace-pre-wrap text-muted-foreground">
{`{
  "questions": [
    {
      "question": "Your question text",
      "options": [
        "Option A",
        "Option B",
        "Option C",
        "Option D"
      ],
      "answer": "Option A"
    }
  ]
}`}
            </pre>
            <Button variant="outline" size="sm" className="mt-4 w-full" onClick={loadExample} data-testid="button-load-example">
              Load Example
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Paste JSON</CardTitle>
            <CardDescription>Upload multiple questions at once.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {imported !== null ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <CheckCircle2 className="w-12 h-12 text-primary mb-3"/>
                <h3 className="text-xl font-bold mb-1">{imported} questions imported</h3>
                <p className="text-muted-foreground mb-6">All questions have been added to the chapter.</p>
                <div className="flex gap-3">
                  <Link href={`/admin/chapters/${chapterId}`}>
                    <Button>View Chapter</Button>
                  </Link>
                  <Button variant="outline" onClick={() => { setImported(null); setJsonText(""); }}>
                    Import More
                  </Button>
                </div>
              </div>
            ) : (
              <>
                <Textarea
                  placeholder="Paste your JSON here..."
                  value={jsonText}
                  onChange={e => setJsonText(e.target.value)}
                  className="font-mono text-xs min-h-[280px] resize-none"
                  data-testid="input-json"
                />
                <Button
                  className="w-full"
                  onClick={handleImport}
                  disabled={!jsonText.trim() || importQuestions.isPending}
                  data-testid="button-import"
                >
                  {importQuestions.isPending
                    ? <><Loader2 className="w-4 h-4 mr-2 animate-spin"/>Importing...</>
                    : <><Upload className="w-4 h-4 mr-2"/>Import Questions</>
                  }
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
