import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { Plus, Search, Phone, Mail, Cake, Users as UsersIcon, ArrowLeft, Clock, DollarSign, CalendarDays } from "lucide-react";
import type { Client } from "@shared/schema";

const statusMap: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  pending: { label: "Pendente", variant: "outline" },
  confirmed: { label: "Confirmado", variant: "default" },
  cancelled: { label: "Cancelado", variant: "destructive" },
  completed: { label: "Finalizado", variant: "secondary" },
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
      toast({ title: initial ? "Cliente atualizado" : "Cliente cadastrado" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao salvar cliente", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Nome *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="input-client-name" />
      </div>
      <div>
        <Label>CPF</Label>
        <Input value={form.cpf} onChange={(e) => setForm({ ...form, cpf: e.target.value })} placeholder="000.000.000-00" data-testid="input-client-cpf" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Telefone</Label>
          <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} data-testid="input-client-phone" />
        </div>
        <div>
          <Label>Email</Label>
          <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} data-testid="input-client-email" />
        </div>
      </div>
      <div>
        <Label>Aniversario</Label>
        <Input type="date" value={form.birthday} onChange={(e) => setForm({ ...form, birthday: e.target.value })} data-testid="input-client-birthday" />
      </div>
      <div>
        <Label>Observacoes</Label>
        <Textarea value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} data-testid="input-client-notes" />
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-client">
        {mutation.isPending ? "Salvando..." : initial ? "Atualizar" : "Cadastrar"}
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
    <div className="space-y-6">
      <Button variant="ghost" onClick={onBack} data-testid="button-back-clients">
        <ArrowLeft className="w-4 h-4 mr-2" /> Voltar
      </Button>

      <div className="flex flex-wrap items-start gap-4">
        <Avatar className="w-16 h-16 flex-shrink-0">
          <AvatarFallback className="bg-primary/10 text-primary text-xl">{initials}</AvatarFallback>
        </Avatar>
        <div className="flex-1 min-w-0">
          <h2 className="text-2xl font-serif font-bold" data-testid="text-client-detail-name">{client.name}</h2>
          <div className="flex flex-wrap items-center gap-4 mt-2 text-sm text-muted-foreground">
            {client.cpf && <span className="flex items-center gap-1" data-testid="text-client-cpf">CPF: {client.cpf}</span>}
            {client.phone && (
              <a href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-green-600 dark:text-green-400" data-testid="link-client-whatsapp">
                <Phone className="w-3.5 h-3.5" /> {client.phone}
              </a>
            )}
            {client.email && <span className="flex items-center gap-1"><Mail className="w-3.5 h-3.5" /> {client.email}</span>}
            {client.birthday && <span className="flex items-center gap-1"><Cake className="w-3.5 h-3.5" /> {client.birthday}</span>}
          </div>
          {client.notes && <p className="text-sm text-muted-foreground mt-2">{client.notes}</p>}
        </div>
        <div className="flex gap-2">
          <Dialog open={editOpen} onOpenChange={setEditOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-edit-client">Editar</Button>
            </DialogTrigger>
            <DialogContent className="max-h-[90vh] overflow-y-auto">
              <DialogHeader><DialogTitle>Editar cliente</DialogTitle></DialogHeader>
              <ClientForm initial={client} onSuccess={() => { setEditOpen(false); queryClient.invalidateQueries({ queryKey: ["/api/clients"] }); }} />
            </DialogContent>
          </Dialog>
          <Button variant="destructive" onClick={() => deleteMutation.mutate(client.id)} disabled={deleteMutation.isPending} data-testid="button-delete-client">
            Excluir
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-green-500/10 flex items-center justify-center flex-shrink-0">
              <DollarSign className="w-5 h-5 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total gasto</p>
              <p className="text-xl font-bold" data-testid="text-client-total-spent">R$ {isLoading ? "..." : stats?.totalSpent || "0.00"}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-blue-500/10 flex items-center justify-center flex-shrink-0">
              <CalendarDays className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Atendimentos</p>
              <p className="text-xl font-bold" data-testid="text-client-total-apts">{isLoading ? "..." : stats?.completedAppointments || 0}</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-md bg-purple-500/10 flex items-center justify-center flex-shrink-0">
              <Clock className="w-5 h-5 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Ultimo atendimento</p>
              <p className="text-xl font-bold" data-testid="text-client-last-apt">{isLoading ? "..." : stats?.lastAppointment || "-"}</p>
            </div>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold mb-4">Historico de atendimentos</h3>
        {isLoading ? (
          <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 rounded-md" />)}</div>
        ) : !stats?.history?.length ? (
          <p className="text-sm text-muted-foreground">Nenhum atendimento registrado</p>
        ) : (
          <div className="space-y-2">
            {stats.history.map((h) => {
              const st = statusMap[h.status] || statusMap.pending;
              return (
                <div key={h.id} className="flex flex-wrap items-center gap-3 p-3 rounded-md bg-muted/30" data-testid={`history-apt-${h.id}`}>
                  <span className="text-sm font-medium w-20 flex-shrink-0">{h.date}</span>
                  <span className="text-sm">{h.time}</span>
                  <span className="text-sm text-muted-foreground">{h.serviceName}</span>
                  <span className="text-xs text-muted-foreground">com {h.professionalName}</span>
                  <span className="text-sm font-medium ml-auto">R$ {Number(h.servicePrice).toFixed(2)}</span>
                  <Badge variant={st.variant}>{st.label}</Badge>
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
    <div className="p-4 sm:p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-clients-title">Clientes</h1>
          <p className="text-sm text-muted-foreground">{clients?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-client"><Plus className="w-4 h-4 mr-2" /> Novo cliente</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Novo cliente</DialogTitle>
            </DialogHeader>
            <ClientForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input placeholder="Buscar clientes..." value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" data-testid="input-search-clients" />
      </div>

      {isLoading ? (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => <Skeleton key={i} className="h-32 rounded-md" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card className="p-12 text-center">
          <UsersIcon className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhum cliente encontrado</p>
        </Card>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((client) => (
            <Card key={client.id} className="p-4 hover-elevate cursor-pointer" onClick={() => setSelectedClient(client)} data-testid={`card-client-${client.id}`}>
              <div className="flex items-start gap-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {client.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{client.name}</p>
                  {client.phone && (
                    <a href={`https://wa.me/55${client.phone.replace(/\D/g, "")}`} className="text-xs text-muted-foreground flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()} data-testid={`link-whatsapp-${client.id}`}>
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
          ))}
        </div>
      )}
    </div>
  );
}
