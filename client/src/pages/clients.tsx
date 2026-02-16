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
import { Plus, Search, Phone, Mail, Cake, Users as UsersIcon } from "lucide-react";
import type { Client } from "@shared/schema";

function ClientForm({ onSuccess, initial }: { onSuccess: () => void; initial?: Client }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    name: initial?.name || "",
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
    <form
      onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }}
      className="space-y-4"
    >
      <div>
        <Label>Nome *</Label>
        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required data-testid="input-client-name" />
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

export default function Clients() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | undefined>();
  const { data: clients, isLoading } = useQuery<Client[]>({ queryKey: ["/api/clients"] });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/clients/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients"] });
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    },
  });

  const filtered = clients?.filter((c) => c.name.toLowerCase().includes(search.toLowerCase())) || [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-clients-title">Clientes</h1>
          <p className="text-sm text-muted-foreground">{clients?.length || 0} cadastrados</p>
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(undefined); }}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-client"><Plus className="w-4 h-4 mr-2" /> Novo cliente</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{editing ? "Editar cliente" : "Novo cliente"}</DialogTitle>
            </DialogHeader>
            <ClientForm initial={editing} onSuccess={() => setOpen(false)} />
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
            <Card key={client.id} className="p-4 hover-elevate cursor-pointer" onClick={() => { setEditing(client); setOpen(true); }} data-testid={`card-client-${client.id}`}>
              <div className="flex items-start gap-3">
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarFallback className="bg-primary/10 text-primary text-sm">
                    {client.name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 min-w-0">
                  <p className="font-medium truncate">{client.name}</p>
                  {client.phone && (
                    <a href={`https://wa.me/${client.phone.replace(/\D/g, "")}`} className="text-xs text-muted-foreground flex items-center gap-1 mt-1" onClick={(e) => e.stopPropagation()} data-testid={`link-whatsapp-${client.id}`}>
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

