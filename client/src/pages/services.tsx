import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Clock, DollarSign, Sparkles } from "lucide-react";
import type { Service } from "@shared/schema";

const categories = ["Esmaltacao", "Alongamento", "Manutencao", "Spa", "Design", "Outros"];

function ServiceForm({ onSuccess, initial }: { onSuccess: () => void; initial?: Service }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: initial?.name || "",
    category: initial?.category || categories[0],
    duration: initial?.duration ? String(initial.duration) : "30",
    price: initial?.price || "",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      const payload = { ...data, duration: Number(data.duration), price: data.price };
      if (initial) {
        await apiRequest("PATCH", `/api/services/${initial.id}`, payload);
      } else {
        await apiRequest("POST", "/api/services", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ title: initial ? "Servico atualizado" : "Servico cadastrado" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar servico", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Nome do servico *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="input-service-name" />
      </div>
      <div>
        <Label>Categoria *</Label>
        <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
          <SelectTrigger data-testid="select-service-category"><SelectValue /></SelectTrigger>
          <SelectContent>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Duracao (min) *</Label>
          <Input type="number" min="5" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} required data-testid="input-service-duration" />
        </div>
        <div>
          <Label>Preco (R$) *</Label>
          <Input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required data-testid="input-service-price" />
        </div>
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-service">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar" : "Cadastrar"}
      </Button>
    </form>
  );
}

export default function Services() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | undefined>();
  const { data: services, isLoading } = useQuery<Service[]>({ queryKey: ["/api/services"] });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/services/${id}`),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["/api/services"] }),
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-services-title">Servicos</h1>
          <p className="text-sm text-muted-foreground">{services?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-service"><Plus className="w-4 h-4 mr-2" /> Novo servico</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar servico" : "Novo servico"}</DialogTitle>
            </DialogHeader>
            <ServiceForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-28 rounded-md" />)}
        </div>
      ) : !services?.length ? (
        <Card className="p-12 text-center">
          <Sparkles className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhum servico cadastrado</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s) => (
            <Card key={s.id} className="p-4 hover-elevate cursor-pointer" onClick={() => { setEditing(s); setOpen(true); }} data-testid={`card-service-${s.id}`}>
              <div className="flex items-start justify-between gap-2 mb-2">
                <p className="font-medium">{s.name}</p>
                <Badge variant="secondary">{s.category}</Badge>
              </div>
              <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="w-3.5 h-3.5" /> {s.duration} min</span>
                <span className="flex items-center gap-1"><DollarSign className="w-3.5 h-3.5" /> R$ {Number(s.price).toFixed(2)}</span>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
