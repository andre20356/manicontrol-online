import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Plus, UserCheck, Phone, Mail, Percent, DollarSign, CalendarDays, TrendingUp, Pencil, Trash2 } from "lucide-react";
import type { Professional } from "@shared/schema";

interface ProfessionalStat {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  commissionPercent: string;
  totalAppointments: number;
  completedAppointments: number;
  monthCompletedAppointments: number;
  totalRevenue: string;
  monthRevenue: string;
  monthCommission: string;
}

function ProfessionalForm({ onSuccess, initial }: { onSuccess: () => void; initial?: Professional }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: initial?.name || "",
    phone: initial?.phone || "",
    email: initial?.email || "",
    commissionPercent: initial?.commissionPercent || "30",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (initial) {
        await apiRequest("PATCH", `/api/professionals/${initial.id}`, data);
      } else {
        await apiRequest("POST", "/api/professionals", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professionals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/professional-stats"] });
      toast({ title: initial ? "Profissional atualizado" : "Profissional cadastrado" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar profissional", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Nome *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="input-prof-name" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Telefone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="input-prof-phone" />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="input-prof-email" />
        </div>
      </div>
      <div>
        <Label>Comissao (%)</Label>
        <Input type="number" min="0" max="100" step="0.5" value={form.commissionPercent} onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })} data-testid="input-prof-commission" />
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-prof">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar" : "Cadastrar"}
      </Button>
    </form>
  );
}

export default function Professionals() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Professional | undefined>();
  const [deleting, setDeleting] = useState<Professional | undefined>();
  const { toast } = useToast();
  const { data: professionals, isLoading } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });
  const { data: stats } = useQuery<ProfessionalStat[]>({ queryKey: ["/api/professional-stats"] });

  const deleteMutation = useMutation({
    mutationFn: async (id: number) => {
      await apiRequest("DELETE", `/api/professionals/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/professionals"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["/api/professional-stats"] });
      toast({ title: "Profissional excluido com sucesso" });
      setDeleting(undefined);
    },
    onError: () => {
      toast({ title: "Erro ao excluir profissional", variant: "destructive" });
    },
  });

  return (
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-professionals-title">Profissionais</h1>
          <p className="text-sm text-muted-foreground">{professionals?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-prof"><Plus className="w-4 h-4 mr-2" /> Novo profissional</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar profissional" : "Novo profissional"}</DialogTitle>
            </DialogHeader>
            <ProfessionalForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="list">
        <TabsList>
          <TabsTrigger value="list" data-testid="tab-prof-list">Equipe</TabsTrigger>
          <TabsTrigger value="earnings" data-testid="tab-prof-earnings">Relatorio de ganhos</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="pt-4">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-28 rounded-md" />)}
            </div>
          ) : !professionals?.length ? (
            <Card className="p-12 text-center">
              <UserCheck className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Nenhum profissional cadastrado</p>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {professionals.map((p) => (
                <Card key={p.id} className="p-4" data-testid={`card-prof-${p.id}`}>
                  <div className="flex items-start gap-3">
                    <Avatar className="w-10 h-10 flex-shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary text-sm">
                        {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium truncate">{p.name}</p>
                      {p.phone && (
                        <a href={`https://wa.me/55${p.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()}>
                          <Phone className="w-3 h-3" /> {p.phone}
                        </a>
                      )}
                      {p.email && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {p.email}</p>
                      )}
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Percent className="w-3 h-3" /> {p.commissionPercent}% comissao</p>
                    </div>
                    <div className="flex gap-1 flex-shrink-0">
                      <Button size="icon" variant="ghost" onClick={() => { setEditing(p); setOpen(true); }} data-testid={`button-edit-prof-${p.id}`}>
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button size="icon" variant="ghost" onClick={() => setDeleting(p)} data-testid={`button-delete-prof-${p.id}`}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="earnings" className="space-y-4 pt-4">
          {!stats?.length ? (
            <Card className="p-12 text-center">
              <DollarSign className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
              <p className="text-muted-foreground">Nenhum dado de ganhos disponivel</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {stats.map((p) => (
                <Card key={p.id} className="p-5" data-testid={`earnings-prof-${p.id}`}>
                  <div className="flex flex-wrap items-start gap-4">
                    <Avatar className="w-12 h-12 flex-shrink-0">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-lg">{p.name}</p>
                      <p className="text-sm text-muted-foreground">{p.commissionPercent}% comissao</p>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-4">
                    <div className="p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-2 mb-1">
                        <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Atendimentos (mes)</span>
                      </div>
                      <p className="text-lg font-bold">{p.monthCompletedAppointments}</p>
                    </div>
                    <div className="p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-2 mb-1">
                        <TrendingUp className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Receita (mes)</span>
                      </div>
                      <p className="text-lg font-bold text-blue-600 dark:text-blue-400">R$ {p.monthRevenue}</p>
                    </div>
                    <div className="p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-2 mb-1">
                        <DollarSign className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Comissao (mes)</span>
                      </div>
                      <p className="text-lg font-bold text-green-600 dark:text-green-400">R$ {p.monthCommission}</p>
                    </div>
                    <div className="p-3 rounded-md bg-muted/30">
                      <div className="flex items-center gap-2 mb-1">
                        <CalendarDays className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">Total geral</span>
                      </div>
                      <p className="text-lg font-bold">{p.completedAppointments}</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>

      <AlertDialog open={!!deleting} onOpenChange={(o) => { if (!o) setDeleting(undefined); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir profissional</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir <strong>{deleting?.name}</strong>? Esta acao nao pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel data-testid="button-cancel-delete-prof">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              data-testid="button-confirm-delete-prof"
            >
              {deleteMutation.isPending ? "Excluindo..." : "Excluir"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
