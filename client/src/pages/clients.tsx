import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Phone, Mail, Cake, Users as UsersIcon, ArrowLeft, Clock, DollarSign, CalendarDays, ExternalLink } from "lucide-react";
import { motion } from "framer-motion";
import type { Client } from "@shared/schema";

const statusConfig: Record<string, { label: string; color: string }> = {
  pending: { label: "Pendente", color: "bg-yellow-500/15 text-yellow-400 border-yellow-500/20" },
  confirmed: { label: "Confirmado", color: "bg-primary/15 text-primary border-primary/20" },
  cancelled: { label: "Cancelado", color: "bg-red-500/15 text-red-400 border-red-500/20" },
  completed: { label: "Finalizado", color: "bg-blue-500/15 text-blue-400 border-blue-500/20" },
};

interface ClientStats {
  totalSpent: string;
  totalAppointments: number;
  completedAppointments: number;
  lastAppointment: string | null;
  history: Array<{
    id: number;
    date: string;
    time: string;
    status: string;
    serviceName: string;
    servicePrice: string;
    professionalName: string;
  }>;
}

function ClientForm({ onSuccess, initial }: { onSuccess: () => void; initial?: Client }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: initial?.name || "",
    cpf: initial?.cpf || "",
    phone: initial?.phone || "",
    email: initial?.email || "",
    birthday: initial?.birthday || "",
    notes: initial?.notes || "",
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      if (initial) {
        await apiRequest("PATCH", `/api/clients/${initial.id}`, data);
      } else {
        await apiRequest("POST", "/api/clients", data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: initial ? "Cliente atualizado com sucesso" : "Cliente cadastrado com sucesso" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar cliente", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Nome *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required placeholder="Nome completo" data-testid="input-client-name" className="rounded-xl" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">CPF</Label>
        <Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} placeholder="000.000.000-00" data-testid="input-client-cpf" className="rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Telefone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="(00) 90000-0000" data-testid="input-client-phone" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Email</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="email@exemplo.com" data-testid="input-client-email" className="rounded-xl" />
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Aniversário</Label>
        <Input type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} data-testid="input-client-birthday" className="rounded-xl" />
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Observações</Label>
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} placeholder="Preferências, alergias..." data-testid="input-client-notes" className="rounded-xl resize-none" rows={3} />
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-client">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar Cliente" : "Cadastrar Cliente"}
      </Button>
    </form>
  );
}

function ClientDetail({ client, onBack }: { client: Client; onBack: () => void }) {
  const [editOpen, setEditOpen] = useState(false);
  const { data: stats, isLoading } = useQuery<ClientStats>({
    queryKey: ["/api/clients", client.id, "stats"],
    queryFn: async () => {
      const res = await fetch(`/api/clients/${client.id}/stats`, { credentials: "include" });
      if (!res.ok) throw new Error("Failed");
      return res.json();
    },
  });
  const { toast } = useToast();
  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/clients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
      toast({ title: "Cliente removido" });
      onBack();
    },
  });

  const initials = client.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <Button variant="ghost" onClick={onBack} className="rounded-xl -ml-2" data-testid="button-back-clients">
        <ArrowLeft className="w-4 h-4 mr-2" /> Voltar aos Clientes
      </Button>

      <Card className="p-6 border-border/50">
        <div className="flex flex-wrap items-start gap-5">
          <Avatar className="w-16 h-16 flex-shrink-0">
            <AvatarFallback className="bg-primary/15 text-primary text-xl font-bold">{initials}</AvatarFallback>
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-2xl font-bold" data-testid="text-client-detail-name">{client.name}</h2>
            <div className="flex flex-wrap items-center gap-4 mt-2">
              {client.cpf && <span className="text-sm text-muted-foreground" data-testid="text-client-cpf">CPF: {client.cpf}</span>}
              {client.phone && (
                <a href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1.5 text-sm text-primary hover:text-primary/80 transition-colors" data-testid="link-client-whatsapp">
                  <Phone className="w-3.5 h-3.5" /> {client.phone}
                </a>
              )}
              {client.email && <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Mail className="w-3.5 h-3.5" /> {client.email}</span>}
              {client.birthday && <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Cake className="w-3.5 h-3.5" /> {client.birthday}</span>}
            </div>
            {client.notes && <p className="text-sm text-muted-foreground mt-2 p-3 bg-muted/30 rounded-xl">{client.notes}</p>}
          </div>
          <div className="flex gap-2">
            <Dialog open={editOpen} onOpenChange={setEditOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="rounded-xl" data-testid="button-edit-client">Editar</Button>
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader><DialogTitle>Editar Cliente</DialogTitle></DialogHeader>
                <ClientForm initial={client} onSuccess={() => { setEditOpen(false); queryClient.invalidateQueries({ queryKey: ["/api/clients"] }); }} />
              </DialogContent>
            </Dialog>
            <Button variant="destructive" className="rounded-xl" onClick={() => deleteMutation.mutate(client.id)} disabled={deleteMutation.isPending} data-testid="button-delete-client">
              {deleteMutation.isPending ? "..." : "Excluir"}
            </Button>
          </div>
        </div>
      </Card>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { icon: DollarSign, label: "Total gasto", value: `R$ ${isLoading ? "..." : stats?.totalSpent || "0.00"}`, color: "bg-primary/15 text-primary", testId: "text-client-total-spent" },
          { icon: CalendarDays, label: "Atendimentos", value: isLoading ? "..." : String(stats?.completedAppointments || 0), color: "bg-blue-500/15 text-blue-400", testId: "text-client-total-apts" },
          { icon: Clock, label: "Último atendimento", value: isLoading ? "..." : stats?.lastAppointment || "-", color: "bg-purple-500/15 text-purple-400", testId: "text-client-last-apt" },
        ].map(({ icon: Icon, label, value, color, testId }) => (
          <Card key={label} className="p-5 border-border/50">
            <div className="flex items-center gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${color}`}>
                <Icon className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs text-muted-foreground">{label}</p>
                <p className="text-lg font-bold" data-testid={testId}>{value}</p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-6 border-border/50">
        <h3 className="font-semibold mb-4">Histórico de Atendimentos</h3>
        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-14 rounded-xl" />)}</div>
        ) : !stats?.history?.length ? (
          <div className="py-10 flex flex-col items-center text-muted-foreground">
            <CalendarDays className="w-10 h-10 mb-2 opacity-30" />
            <p className="text-sm">Nenhum atendimento registrado</p>
          </div>
        ) : (
          <div className="space-y-2">
            {stats.history.map((h) => {
              const st = statusConfig[h.status] || statusConfig.pending;
              return (
                <div key={h.id} className="flex flex-wrap items-center gap-3 p-3.5 rounded-xl bg-muted/20 border border-border/40" data-testid={`history-apt-${h.id}`}>
                  <span className="text-sm font-medium w-22 flex-shrink-0 text-muted-foreground">{h.date}</span>
                  <span className="text-sm font-medium">{h.time}</span>
                  <span className="text-sm text-foreground">{h.serviceName}</span>
                  <span className="text-xs text-muted-foreground">com {h.professionalName}</span>
                  <span className="text-sm font-semibold text-primary ml-auto">R$ {Number(h.servicePrice).toFixed(2)}</span>
                  <span className={`text-xs px-2.5 py-1 rounded-full font-medium border ${st.color}`}>{st.label}</span>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}

export default function Clients() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const { data: clients, isLoading } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  const filtered = clients?.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())) || [];

  if (selectedClient) {
    const latest = clients?.find((c) => c.id === selectedClient.id) || selectedClient;
    return (
      <div className="p-4 sm:p-6">
        <ClientDetail client={latest} onBack={() => setSelectedClient(null)} />
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-clients-title">Clientes</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{clients?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" data-testid="button-add-client">
              <Plus className="w-4 h-4 mr-2" /> Novo Cliente
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Novo Cliente</DialogTitle>
            </DialogHeader>
            <ClientForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar clientes..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10 rounded-xl"
          data-testid="input-search-clients"
        />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32 rounded-2xl" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-16 text-center border-border/50">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <UsersIcon className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <p className="font-medium text-foreground">Nenhum cliente encontrado</p>
          <p className="text-sm text-muted-foreground mt-1">Adicione seu primeiro cliente para começar</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client, i) => (
            <motion.div
              key={client.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.3 }}
            >
              <Card
                className="p-4 hover:shadow-lg hover:shadow-black/20 hover:-translate-y-0.5 transition-all duration-200 cursor-pointer border-border/50 group"
                onClick={() => setSelectedClient(client)}
                data-testid={`card-client-${client.id}`}
              >
                <div className="flex items-start gap-3">
                  <Avatar className="w-11 h-11 flex-shrink-0">
                    <AvatarFallback className="bg-primary/15 text-primary text-sm font-bold">
                      {client.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-semibold truncate text-foreground group-hover:text-primary transition-colors">{client.name}</p>
                      <ExternalLink className="w-3 h-3 text-muted-foreground/40 flex-shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </div>
                    {client.phone && (
                      <a
                        href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`}
                        className="text-xs text-primary/70 flex items-center gap-1 mt-1 hover:text-primary transition-colors"
                        onClick={(e) => e.stopPropagation()}
                        data-testid={`link-whatsapp-${client.id}`}
                      >
                        <Phone className="w-3 h-3" /> {client.phone}
                      </a>
                    )}
                    {client.email && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Mail className="w-3 h-3" /> {client.email}
                      </p>
                    )}
                    {client.birthday && (
                      <p className="text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Cake className="w-3 h-3" /> {client.birthday}
                      </p>
                    )}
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
