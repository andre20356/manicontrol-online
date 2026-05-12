import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Clock, DollarSign, Sparkles, Pencil, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import type { Service } from "@shared/schema";

const categories = ["Esmaltação", "Alongamento", "Manutenção", "Spa", "Design", "Outros"];

const categoryColors: Record<string, string> = {
  "Esmaltação": "bg-pink-500/15 text-pink-400",
  "Alongamento": "bg-purple-500/15 text-purple-400",
  "Manutenção": "bg-blue-500/15 text-blue-400",
  "Spa": "bg-teal-500/15 text-teal-400",
  "Design": "bg-orange-500/15 text-orange-400",
  "Outros": "bg-slate-500/15 text-slate-400",
};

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
      toast({ title: initial ? "Serviço atualizado com sucesso" : "Serviço cadastrado com sucesso" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar serviço", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nome do Serviço *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Ex: Manicure completa" data-testid="input-service-name" className="rounded-xl" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Categoria *</Label>
        <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
          <SelectTrigger data-testid="select-service-category" className="rounded-xl"><SelectValue /></SelectTrigger>
          <SelectContent>
            {categories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Duração (min) *</Label>
          <Input type="number" min="5" value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} required data-testid="input-service-duration" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Preço (R$) *</Label>
          <Input type="number" step="0.01" min="0" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} required data-testid="input-service-price" className="rounded-xl" />
        </div>
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-service">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar Serviço" : "Cadastrar Serviço"}
      </Button>
    </form>
  );
}

export default function Services() {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Service | undefined>();
  const { data: services, isLoading } = useQuery<Service[]>({ queryKey: ["/api/services"] });
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/services/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/services"] });
      toast({ title: "Serviço removido" });
    },
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-services-title">Serviços</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{services?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" data-testid="button-add-service">
              <Plus className="w-4 h-4 mr-2" /> Novo Serviço
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editing ? "Editar Serviço" : "Novo Serviço"}</DialogTitle>
            </DialogHeader>
            <ServiceForm initial={editing} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : !services?.length ? (
        <Card className="p-16 text-center border-border/50">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <Sparkles className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <p className="font-medium text-foreground">Nenhum serviço cadastrado</p>
          <p className="text-sm text-muted-foreground mt-1">Crie seu primeiro serviço para começar</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map((s, i) => (
            <motion.div
              key={s.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <Card
                className="p-5 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 border-border/50 group"
                data-testid={`card-service-${s.id}`}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-foreground truncate">{s.name}</p>
                    <span className={`inline-flex items-center mt-1.5 text-xs px-2.5 py-1 rounded-full font-medium ${categoryColors[s.category] || categoryColors["Outros"]}`}>
                      {s.category}
                    </span>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-8 h-8 rounded-lg"
                      onClick={() => { setEditing(s); setOpen(true); }}
                      data-testid={`button-edit-service-${s.id}`}
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-8 h-8 rounded-lg text-destructive hover:text-destructive"
                      onClick={() => deleteMutation.mutate(s.id)}
                      data-testid={`button-delete-service-${s.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{s.duration} min</span>
                  </div>
                  <div className="flex items-center gap-1 text-primary font-bold">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>R$ {Number(s.price).toFixed(2)}</span>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
