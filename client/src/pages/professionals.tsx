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
import { motion } from "framer-motion";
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
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nome *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Nome completo" data-testid="input-prof-name" className="rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Telefone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(00) 90000-0000" data-testid="input-prof-phone" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" data-testid="input-prof-email" className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Comissão (%)</Label>
        <Input type="number" min="0" max="100" step="0.5" value={form.commissionPercent} onChange={(e) => setForm({ ...form, commissionPercent: e.target.value })} data-testid="input-prof-commission" className="rounded-xl" />
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-prof">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar" : "Cadastrar Profissional"}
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
      toast({ title: "Profissional excluído com sucesso" });
      setDeleting(undefined);
    },
    onError: () => {
      toast({ title: "Erro ao excluir profissional", variant: "destructive" });
    },
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-professionals-title">Profissionais</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{professionals?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" data-testid="button-add-prof">
              <Plus className="w-4 h-4 mr-2" /> Novo Profissional
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar Profissional" : "Novo Profissional"}</DialogTitle>
            </DialogHeader>
            <ProfessionalForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Tabs defaultValue="list">
        <TabsList className="rounded-xl">
          <TabsTrigger value="list" className="rounded-lg" data-testid="tab-prof-list">Equipe</TabsTrigger>
          <TabsTrigger value="earnings" className="rounded-lg" data-testid="tab-prof-earnings">Relatório de Ganhos</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="pt-5">
          {isLoading ? (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
            </div>
          ) : !professionals?.length ? (
            <Card className="p-16 text-center border-border/50">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <UserCheck className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-medium text-foreground">Nenhum profissional cadastrado</p>
              <p className="text-sm text-muted-foreground mt-1">Adicione sua equipe para começar</p>
            </Card>
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {professionals.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <Card className="p-5 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 border-border/50 group" data-testid={`card-prof-${p.id}`}>
                    <div className="flex items-start gap-3">
                      <Avatar className="w-12 h-12 flex-shrink-0">
                        <AvatarFallback className="bg-primary/15 text-primary text-sm font-bold">
                          {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-foreground truncate">{p.name}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">
                            {p.commissionPercent}% comissão
                          </span>
                        </div>
                        {p.phone && (
                          <a href={`https://wa.me/55${p.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="text-xs text-muted-foreground flex items-center gap-1 mt-1.5 hover:text-primary transition-colors" onClick={(e) => e.stopPropagation()}>
                            <Phone className="w-3 h-3" /> {p.phone}
                          </a>
                        )}
                        {p.email && (
                          <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {p.email}</p>
                        )}
                      </div>
                      <div className="flex flex-col gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg" onClick={() => { setEditing(p); setOpen(true); }} data-testid={`button-edit-prof-${p.id}`}>
                          <Pencil className="w-3.5 h-3.5" />
                        </Button>
                        <Button size="icon" variant="ghost" className="w-8 h-8 rounded-lg text-destructive hover:text-destructive" onClick={() => setDeleting(p)} data-testid={`button-delete-prof-${p.id}`}>
                          <Trash2 className="w-3.5 h-3.5" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="earnings" className="space-y-4 pt-5">
          {!stats?.length ? (
            <Card className="p-16 text-center border-border/50">
              <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                <DollarSign className="w-8 h-8 text-muted-foreground/40" />
              </div>
              <p className="font-medium text-foreground">Nenhum dado disponível</p>
              <p className="text-sm text-muted-foreground mt-1">Os ganhos aparecerão após os primeiros atendimentos</p>
            </Card>
          ) : (
            <div className="space-y-4">
              {stats.map((p, i) => (
                <motion.div
                  key={p.id}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.3 }}
                >
                  <Card className="p-6 border-border/50" data-testid={`earnings-prof-${p.id}`}>
                    <div className="flex flex-wrap items-center gap-4 mb-5">
                      <Avatar className="w-12 h-12 flex-shrink-0">
                        <AvatarFallback className="bg-primary/15 text-primary font-bold">
                          {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-semibold text-lg text-foreground">{p.name}</p>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-medium">{p.commissionPercent}% comissão</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {[
                        { icon: CalendarDays, label: "Atendimentos (mês)", value: String(p.monthCompletedAppointments), color: "text-foreground", bg: "bg-muted/40" },
                        { icon: TrendingUp, label: "Receita (mês)", value: `R$ ${p.monthRevenue}`, color: "text-blue-400", bg: "bg-blue-500/10" },
                        { icon: DollarSign, label: "Comissão (mês)", value: `R$ ${p.monthCommission}`, color: "text-primary", bg: "bg-primary/10" },
                        { icon: CalendarDays, label: "Total geral", value: String(p.completedAppointments), color: "text-foreground", bg: "bg-muted/40" },
                      ].map(({ icon: Icon, label, value, color, bg }) => (
                        <div key={label} className={`p-3.5 rounded-xl ${bg}`}>
                          <div className="flex items-center gap-2 mb-2">
                            <Icon className={`w-3.5 h-3.5 ${color}`} />
                            <span className="text-xs text-muted-foreground">{label}</span>
                          </div>
                          <p className={`text-lg font-bold ${color}`}>{value}</p>
                        </div>
                      ))}
                    </div>
                  </Card>
                </motion.div>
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
              Tem certeza que deseja excluir <strong>{deleting?.name}</strong>? Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="rounded-xl" data-testid="button-cancel-delete-prof">Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleting && deleteMutation.mutate(deleting.id)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90 rounded-xl"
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
