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
import { Plus, Receipt, Trash2 } from "lucide-react";
import { format } from "date-fns";
import type { Expense } from "@shared/schema";

const expenseCategories = ["Aluguel", "Produtos", "Equipamentos", "Marketing", "Salarios", "Outros"];

function ExpenseForm({ onSuccess }: { onSuccess: () => void }) {
  const { toast } = useToast();
  const [form, setForm] = useState({
    description: "",
    amount: "",
    category: expenseCategories[0],
    date: format(new Date(), "yyyy-MM-dd"),
  });

  const mutation = useMutation({
    mutationFn: async (data: typeof form) => {
      await apiRequest("POST", "/api/expenses", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      toast({ title: "Despesa registrada" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao registrar despesa", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div>
        <Label>Descricao *</Label>
        <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required data-testid="input-expense-desc" />
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label>Valor (R$) *</Label>
          <Input type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required data-testid="input-expense-amount" />
        </div>
        <div>
          <Label>Categoria *</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger data-testid="select-expense-category"><SelectValue /></SelectTrigger>
            <SelectContent>
              {expenseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div>
        <Label>Data *</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-expense-date" />
      </div>
      <Button type="submit" className="w-full" disabled={mutation.isPending} data-testid="button-save-expense">
        {mutation.isPending ? "Salvando..." : "Registrar despesa"}
      </Button>
    </form>
  );
}

export default function Expenses() {
  const [open, setOpen] = useState(false);
  const { data: expenses, isLoading } = useQuery<Expense[]>({ queryKey: ["/api/expenses"] });
  const { toast } = useToast();

  const deleteMutation = useMutation({
    mutationFn: (id: number) => apiRequest("DELETE", `/api/expenses/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/expenses"] });
      toast({ title: "Despesa removida" });
    },
  });

  const currentMonth = format(new Date(), "yyyy-MM");
  const monthTotal = expenses?.filter((e) => e.date.startsWith(currentMonth)).reduce((sum, e) => sum + Number(e.amount), 0) || 0;
  const sorted = [...(expenses || [])].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-serif font-bold tracking-tight" data-testid="text-expenses-title">Despesas</h1>
          <p className="text-sm text-muted-foreground">{expenses?.length || 0} registradas</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-expense"><Plus className="w-4 h-4 mr-2" /> Nova despesa</Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar despesa</DialogTitle>
            </DialogHeader>
            <ExpenseForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <Card className="p-5">
        <p className="text-sm text-muted-foreground mb-1">Total do mes</p>
        <p className="text-2xl font-bold text-red-600 dark:text-red-400" data-testid="text-month-expenses">R$ {monthTotal.toFixed(2)}</p>
      </Card>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-16 rounded-md" />)}</div>
      ) : sorted.length === 0 ? (
        <Card className="p-12 text-center">
          <Receipt className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
          <p className="text-muted-foreground">Nenhuma despesa registrada</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sorted.map((e) => (
            <Card key={e.id} className="p-4" data-testid={`card-expense-${e.id}`}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-md bg-red-500/10 flex items-center justify-center flex-shrink-0">
                    <Receipt className="w-4 h-4 text-red-500" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{e.description}</p>
                    <p className="text-xs text-muted-foreground">{e.date}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{e.category}</Badge>
                  <span className="text-sm font-medium text-red-600 dark:text-red-400">- R$ {Number(e.amount).toFixed(2)}</span>
                  <Button size="icon" variant="ghost" onClick={() => deleteMutation.mutate(e.id)} data-testid={`button-delete-expense-${e.id}`}>
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
