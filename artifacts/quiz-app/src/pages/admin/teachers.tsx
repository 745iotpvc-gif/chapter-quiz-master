import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AdminLayout } from "@/components/layout/admin-layout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Users, Plus, Trash2, ShieldCheck, Loader2, Eye, EyeOff, X } from "lucide-react";
import { format } from "date-fns";
import { getToken, getTeacher } from "@/lib/auth";
import { useQuery, useMutation } from "@tanstack/react-query";

interface TeacherRecord {
  id: number;
  username: string;
  isAdmin: boolean;
  createdAt: string;
}

async function fetchTeachers(): Promise<TeacherRecord[]> {
  const res = await fetch("/api/teachers", {
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) throw new Error("Failed to fetch teachers");
  return res.json();
}

async function createTeacher(data: { username: string; password: string }): Promise<TeacherRecord> {
  const res = await fetch("/api/teachers", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) throw new Error(json.error ?? "Failed to create teacher");
  return json;
}

async function deleteTeacher(id: number): Promise<void> {
  const res = await fetch(`/api/teachers/${id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${getToken()}` },
  });
  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error((json as any).error ?? "Failed to delete teacher");
  }
}

const TEACHERS_KEY = ["teachers"];

export default function AdminTeachers() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const me = getTeacher();
  const [showForm, setShowForm] = useState(false);
  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  const { data: teachers, isLoading } = useQuery({ queryKey: TEACHERS_KEY, queryFn: fetchTeachers });

  const createMut = useMutation({
    mutationFn: createTeacher,
    onSuccess: () => {
      toast({ title: "Teacher added", description: `${newUsername} can now log in.` });
      qc.invalidateQueries({ queryKey: TEACHERS_KEY });
      setNewUsername(""); setNewPassword(""); setShowForm(false);
    },
    onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
  });

  const deleteMut = useMutation({
    mutationFn: deleteTeacher,
    onSuccess: () => { toast({ title: "Teacher removed" }); qc.invalidateQueries({ queryKey: TEACHERS_KEY }); },
    onError: (err: any) => toast({ variant: "destructive", title: "Error", description: err.message }),
  });

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newUsername.trim() || !newPassword) return;
    createMut.mutate({ username: newUsername.trim(), password: newPassword });
  }

  function handleDelete(id: number, username: string) {
    if (!confirm(`Remove teacher "${username}"? They will no longer be able to log in.`)) return;
    deleteMut.mutate(id);
  }

  return (
    <AdminLayout>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold font-serif">Teachers</h1>
          <p className="text-muted-foreground mt-1">Manage who can log in and create quizzes.</p>
        </div>
        <Button onClick={() => setShowForm(v => !v)} data-testid="button-add-teacher">
          {showForm ? <><X className="w-4 h-4 mr-2" />Cancel</> : <><Plus className="w-4 h-4 mr-2" />Add Teacher</>}
        </Button>
      </div>

      {showForm && (
        <Card className="p-6 mb-6 border-primary/30">
          <h2 className="font-bold text-lg mb-4">New Teacher Account</h2>
          <form onSubmit={handleCreate} className="grid sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Username</Label>
              <Input
                placeholder="e.g. MrsSharma"
                value={newUsername}
                onChange={e => setNewUsername(e.target.value)}
                data-testid="input-new-username"
              />
            </div>
            <div className="space-y-1.5">
              <Label>Password</Label>
              <div className="relative">
                <Input
                  type={showPwd ? "text" : "password"}
                  placeholder="Min 6 characters"
                  value={newPassword}
                  onChange={e => setNewPassword(e.target.value)}
                  className="pr-10"
                  data-testid="input-new-password"
                />
                <button type="button" onClick={() => setShowPwd(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                  {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="sm:col-span-2 flex justify-end">
              <Button type="submit" disabled={!newUsername.trim() || !newPassword || createMut.isPending} data-testid="button-create-teacher">
                {createMut.isPending ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Creating...</> : "Create Teacher"}
              </Button>
            </div>
          </form>
        </Card>
      )}

      {isLoading ? (
        <div className="space-y-3">{[1,2,3].map(i => <Skeleton key={i} className="h-20 rounded-xl" />)}</div>
      ) : teachers && teachers.length > 0 ? (
        <div className="space-y-2">
          {teachers.map(t => (
            <Card key={t.id} className="px-5 py-4 flex items-center gap-4" data-testid={`row-teacher-${t.id}`}>
              <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm shrink-0">
                {t.username.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-semibold">{t.username}</span>
                  {t.isAdmin && (
                    <span className="flex items-center gap-1 text-xs font-medium bg-primary/10 text-primary px-2 py-0.5 rounded-full">
                      <ShieldCheck className="w-3 h-3" /> Admin
                    </span>
                  )}
                  {t.id === me?.id && (
                    <span className="text-xs text-muted-foreground">(you)</span>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Added {format(new Date(t.createdAt), "MMM d, yyyy")}</p>
              </div>
              {!t.isAdmin && (
                <Button
                  variant="ghost" size="sm"
                  className="text-muted-foreground hover:text-destructive shrink-0"
                  onClick={() => handleDelete(t.id, t.username)}
                  disabled={deleteMut.isPending}
                  data-testid={`button-remove-${t.id}`}
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <Card className="p-16 text-center border-dashed">
          <div className="mx-auto w-14 h-14 rounded-full bg-muted flex items-center justify-center mb-4">
            <Users className="w-7 h-7 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No teachers yet</h3>
          <p className="text-muted-foreground mb-4">Add teacher accounts so others can log in and create quizzes.</p>
          <Button onClick={() => setShowForm(true)}>Add First Teacher</Button>
        </Card>
      )}
    </AdminLayout>
  );
}
