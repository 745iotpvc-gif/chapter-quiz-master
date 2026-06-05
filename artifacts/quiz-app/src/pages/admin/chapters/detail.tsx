import { useState } from "react";
import { useParams, Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGetChapter, getGetChapterQueryKey,
  useGetChapterStats, getGetChapterStatsQueryKey,
  useCreateQuestion,
  useDeleteQuestion,
  useUpdateChapter,
  getListChaptersQueryKey,
} from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Plus, Trash2, Upload, CheckCircle2, Circle, Users, Trophy, TrendingUp, Loader2, Pencil, X, Check } from "lucide-react";
import { useForm, useFieldArray } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";

const questionSchema = z.object({
  questionText: z.string().min(1, "Question text is required"),
  options: z.array(z.object({ optionText: z.string().min(1, "Option text required"), isCorrect: z.boolean() })).min(2),
}).refine(d => d.options.some(o => o.isCorrect), { message: "At least one option must be marked correct", path: ["options"] });

type QuestionForm = z.infer<typeof questionSchema>;

export default function ChapterDetail() {
  const { id } = useParams<{ id: string }>();
  const chapterId = parseInt(id, 10);
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingName, setEditingName] = useState(false);
  const [nameValue, setNameValue] = useState("");

  const { data: chapter, isLoading } = useGetChapter(chapterId, { query: { enabled: !!chapterId, queryKey: getGetChapterQueryKey(chapterId) } });
  const { data: stats } = useGetChapterStats(chapterId, { query: { enabled: !!chapterId, queryKey: getGetChapterStatsQueryKey(chapterId) } });
  const createQuestion = useCreateQuestion();
  const deleteQuestion = useDeleteQuestion();
  const updateChapter = useUpdateChapter();

  const form = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: {
      questionText: "",
      options: [
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
        { optionText: "", isCorrect: false },
      ],
    },
  });

  const { fields } = useFieldArray({ control: form.control, name: "options" });

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: getGetChapterQueryKey(chapterId) });
    queryClient.invalidateQueries({ queryKey: getListChaptersQueryKey() });
  }

  function onSubmit(values: QuestionForm) {
    createQuestion.mutate({ id: chapterId, data: values }, {
      onSuccess: () => {
        toast({ title: "Question added" });
        form.reset();
        setShowAddForm(false);
        invalidate();
      },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to add question." }),
    });
  }

  function handleDeleteQuestion(qid: number) {
    deleteQuestion.mutate({ id: qid }, {
      onSuccess: () => { toast({ title: "Question deleted" }); invalidate(); },
      onError: () => toast({ variant: "destructive", title: "Error", description: "Failed to delete question." }),
    });
  }

  function handleSaveName() {
    if (!nameValue.trim()) return;
    updateChapter.mutate({ id: chapterId, data: { name: nameValue } }, {
      onSuccess: () => {
        toast({ title: "Chapter updated" });
        queryClient.invalidateQueries({ queryKey: getGetChapterQueryKey(chapterId) });
        queryClient.invalidateQueries({ queryKey: getListChaptersQueryKey() });
        setEditingName(false);
      },
    });
  }

  function startEditName() {
    setNameValue(chapter?.name ?? "");
    setEditingName(true);
  }

  if (isLoading) {
    return (
      <AdminLayout>
        <Skeleton className="h-10 w-64 mb-4" />
        <div className="space-y-4">{[1,2,3].map(i=><Skeleton key={i} className="h-32 rounded-xl"/>)}</div>
      </AdminLayout>
    );
  }

  if (!chapter) {
    return (
      <AdminLayout>
        <p className="text-muted-foreground">Chapter not found.</p>
        <Link href="/admin/chapters"><Button variant="outline" className="mt-4"><ArrowLeft className="w-4 h-4 mr-2"/>Back</Button></Link>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href="/admin/chapters" className="text-sm text-muted-foreground hover:text-foreground flex items-center mb-4">
          <ArrowLeft className="w-4 h-4 mr-1"/> Back to Chapters
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div>
            {editingName ? (
              <div className="flex items-center gap-2">
                <Input value={nameValue} onChange={e=>setNameValue(e.target.value)} className="text-xl font-bold h-10 w-72" data-testid="input-edit-name"/>
                <Button size="sm" onClick={handleSaveName} disabled={updateChapter.isPending}><Check className="w-4 h-4"/></Button>
                <Button size="sm" variant="ghost" onClick={()=>setEditingName(false)}><X className="w-4 h-4"/></Button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <h1 className="text-3xl font-bold font-serif">{chapter.name}</h1>
                <Button size="sm" variant="ghost" onClick={startEditName} data-testid="button-edit-name"><Pencil className="w-4 h-4"/></Button>
              </div>
            )}
            {chapter.description && <p className="text-muted-foreground mt-1">{chapter.description}</p>}
          </div>
          <div className="flex gap-2">
            <Link href={`/admin/chapters/${chapter.id}/import`}>
              <Button variant="outline" data-testid="button-import"><Upload className="w-4 h-4 mr-2"/>Import JSON</Button>
            </Link>
            <Button onClick={()=>setShowAddForm(v=>!v)} data-testid="button-add-question">
              <Plus className="w-4 h-4 mr-2"/>{showAddForm ? "Cancel" : "Add Question"}
            </Button>
          </div>
        </div>
      </div>

      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatBadge label="Attempts" value={stats.totalAttempts} icon={Users}/>
          <StatBadge label="Avg Score" value={`${stats.averagePercentage.toFixed(1)}%`} icon={TrendingUp}/>
          <StatBadge label="Highest" value={`${stats.highestScore.toFixed(1)}%`} icon={Trophy}/>
          <StatBadge label="Lowest" value={`${stats.lowestScore.toFixed(1)}%`} icon={Trophy}/>
        </div>
      )}

      {showAddForm && (
        <Card className="mb-6 border-primary/40">
          <CardHeader><CardTitle className="text-base">New Question</CardTitle></CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="questionText" render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <Input placeholder="Enter question text..." {...field} data-testid="input-question-text"/>
                    </FormControl>
                    <FormMessage/>
                  </FormItem>
                )}/>
                <div className="grid sm:grid-cols-2 gap-3">
                  {fields.map((f, i) => (
                    <div key={f.id} className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const opts = form.getValues("options").map((o, idx) => ({ ...o, isCorrect: idx === i }));
                          form.setValue("options", opts);
                        }}
                        className="shrink-0"
                        data-testid={`radio-correct-${i}`}
                      >
                        {form.watch(`options.${i}.isCorrect`)
                          ? <CheckCircle2 className="w-5 h-5 text-primary"/>
                          : <Circle className="w-5 h-5 text-muted-foreground"/>}
                      </button>
                      <FormField control={form.control} name={`options.${i}.optionText`} render={({ field }) => (
                        <FormItem className="flex-1">
                          <FormControl>
                            <Input placeholder={`Option ${String.fromCharCode(65+i)}`} {...field} data-testid={`input-option-${i}`}/>
                          </FormControl>
                          <FormMessage/>
                        </FormItem>
                      )}/>
                    </div>
                  ))}
                </div>
                {(form.formState.errors as any)?.options?.root && (
                  <p className="text-sm text-destructive">{(form.formState.errors as any).options.root?.message}</p>
                )}
                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => { form.reset(); setShowAddForm(false); }}>Cancel</Button>
                  <Button type="submit" disabled={createQuestion.isPending} data-testid="button-save-question">
                    {createQuestion.isPending && <Loader2 className="w-4 h-4 mr-2 animate-spin"/>}
                    Save Question
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      <div className="space-y-3">
        <h2 className="text-xl font-bold font-serif mb-4">
          Questions <span className="text-muted-foreground font-normal text-base">({chapter.questions.length})</span>
        </h2>
        {chapter.questions.length === 0 ? (
          <Card className="p-12 text-center border-dashed">
            <p className="text-muted-foreground mb-4">No questions yet. Add one above or import from JSON.</p>
            <Button onClick={() => setShowAddForm(true)}><Plus className="w-4 h-4 mr-2"/>Add First Question</Button>
          </Card>
        ) : (
          chapter.questions.map((q, qi) => (
            <Card key={q.id} className="p-5" data-testid={`card-question-${q.id}`}>
              <div className="flex items-start justify-between gap-4">
                <div className="flex-1">
                  <p className="font-medium mb-3">
                    <span className="text-muted-foreground mr-2">Q{qi+1}.</span>
                    {q.questionText}
                  </p>
                  <div className="grid sm:grid-cols-2 gap-2">
                    {q.options.map((opt) => (
                      <div key={opt.id} className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm ${opt.isCorrect ? "bg-primary/10 text-primary border border-primary/20" : "bg-muted/50"}`} data-testid={`option-${opt.id}`}>
                        {opt.isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0"/> : <Circle className="w-4 h-4 shrink-0 text-muted-foreground"/>}
                        {opt.optionText}
                      </div>
                    ))}
                  </div>
                </div>
                <Button
                  variant="ghost" size="sm"
                  className="text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => handleDeleteQuestion(q.id)}
                  disabled={deleteQuestion.isPending}
                  data-testid={`button-delete-q-${q.id}`}
                >
                  <Trash2 className="w-4 h-4"/>
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </AdminLayout>
  );
}

function StatBadge({ label, value, icon: Icon }: { label: string; value: string | number; icon: any }) {
  return (
    <Card className="p-4">
      <div className="flex items-center gap-2 mb-1">
        <Icon className="w-4 h-4 text-muted-foreground"/>
        <span className="text-xs text-muted-foreground">{label}</span>
      </div>
      <p className="text-xl font-bold">{value}</p>
    </Card>
  );
}
