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
import { useToast } from "@/hooks/use-toast";
import { Plus, UserCheck, Phone, Mail, Percent } from "lucide-react";
import type { Professional } from "@shared/schema";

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
  const { data: professionals, isLoading } = useQuery<Professional[]>({ queryKey: ["/api/professionals"] });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-professionals-title">Profissionais</h1>
          <p className="text-sm text-muted-foreground">{professionals?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-prof"><Plus className="w-4 h-4 mr-2" /> Novo profissional</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar profissional" : "Novo profissional"}</DialogTitle>
            </DialogHeader>
            <ProfessionalForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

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
            <Card key={p.id} className="p-4 hover-elevate cursor-pointer" onClick={() => { setEditing(p); setOpen(true); }} data-testid={`card-prof-${p.id}`}>
              <div className="flex items-start gap-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{p.name}</p>
                  {p.phone && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-1"><Phone className="w-3 h-3" /> {p.phone}</p>
                  )}
                  {p.email && (
                    <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Mail className="w-3 h-3" /> {p.email}</p>
                  )}
                  <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5"><Percent className="w-3 h-3" /> {p.commissionPercent}% comissao</p>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
