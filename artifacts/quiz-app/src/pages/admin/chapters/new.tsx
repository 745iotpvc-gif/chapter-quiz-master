import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useCreateChapter, getListChaptersQueryKey } from "@workspace/api-client-react";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

const formSchema = z.object({
  name: z.string().min(1, "Chapter name is required"),
  description: z.string().optional(),
});

export default function NewChapter() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const createChapter = useCreateChapter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      description: "",
    },
  });

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    createChapter.mutate({ data: values }, {
      onSuccess: (chapter) => {
        toast({
          title: "Chapter created",
          description: "Your new chapter has been created successfully.",
        });
        queryClient.invalidateQueries({ queryKey: getListChaptersQueryKey() });
        setLocation(`/admin/chapters/${chapter.id}`);
      },
      onError: (error: any) => {
        toast({
          variant: "destructive",
          title: "Error",
          description: error.message || "Failed to create chapter",
        });
      }
    });
  };

  return (
    <AdminLayout>
      <div className="mb-6">
        <Link href="/admin" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center mb-4">
          <ArrowLeft className="w-4 h-4 mr-1" /> Back to Dashboard
        </Link>
        <h1 className="text-3xl font-bold font-serif text-foreground">Create Chapter</h1>
        <p className="text-muted-foreground mt-1">Add a new lesson chapter to start creating quizzes.</p>
      </div>

      <div className="max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Chapter Details</CardTitle>
            <CardDescription>Provide basic information about the chapter.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Chapter Name</FormLabel>
                      <FormControl>
                        <Input placeholder="e.g. Chapter 1: Introduction to Biology" {...field} data-testid="input-chapter-name" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Brief description of what this chapter covers..." 
                          className="resize-none min-h-[100px]"
                          {...field} 
                          data-testid="input-chapter-desc"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-4">
                  <Link href="/admin">
                    <Button type="button" variant="outline">Cancel</Button>
                  </Link>
                  <Button type="submit" disabled={createChapter.isPending} data-testid="button-submit-chapter">
                    {createChapter.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Chapter
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </AdminLayout>
  );
}
