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
import { Plus, Receipt, Trash2, TrendingDown, Tag } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import type { Expense } from "@shared/schema";

const expenseCategories = ["Aluguel", "Produtos", "Equipamentos", "Marketing", "Salários", "Outros"];

const categoryColors: Record<string, string> = {
  "Aluguel": "bg-blue-500/15 text-blue-400",
  "Produtos": "bg-pink-500/15 text-pink-400",
  "Equipamentos": "bg-orange-500/15 text-orange-400",
  "Marketing": "bg-purple-500/15 text-purple-400",
  "Salários": "bg-teal-500/15 text-teal-400",
  "Outros": "bg-slate-500/15 text-slate-400",
};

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
      toast({ title: "Despesa registrada com sucesso" });
      onSuccess();
    },
    onError: () => {
      toast({ title: "Erro ao registrar despesa", variant: "destructive" });
    },
  });

  return (
    <form onSubmit={(e) => { e.preventDefault(); mutation.mutate(form); }} className="space-y-4">
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Descrição *</Label>
        <Input value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required placeholder="Ex: Compra de esmaltes" data-testid="input-expense-desc" className="rounded-xl" />
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Valor (R$) *</Label>
          <Input type="number" step="0.01" min="0" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} required placeholder="0,00" data-testid="input-expense-amount" className="rounded-xl" />
        </div>
        <div className="space-y-1.5">
          <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Categoria *</Label>
          <Select value={form.category} onValueChange={(v) => setForm({ ...form, category: v })}>
            <SelectTrigger data-testid="select-expense-category" className="rounded-xl"><SelectValue /></SelectTrigger>
            <SelectContent>
              {expenseCategories.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-1.5">
        <Label className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Data *</Label>
        <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} required data-testid="input-expense-date" className="rounded-xl" />
      </div>
      <Button type="submit" className="w-full rounded-xl" disabled={mutation.isPending} data-testid="button-save-expense">
        {mutation.isPending ? "Salvando..." : "Registrar Despesa"}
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
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight" data-testid="text-expenses-title">Despesas</h1>
          <p className="text-sm text-muted-foreground mt-0.5">{expenses?.length || 0} registradas</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="rounded-xl" data-testid="button-add-expense">
              <Plus className="w-4 h-4 mr-2" /> Nova Despesa
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Registrar Despesa</DialogTitle>
            </DialogHeader>
            <ExpenseForm onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Month Summary Card */}
      <Card className="p-6 border-border/50 bg-gradient-to-br from-red-500/5 to-transparent">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-red-500/15 flex items-center justify-center flex-shrink-0">
            <TrendingDown className="w-6 h-6 text-red-400" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total do mês atual</p>
            <p className="text-3xl font-bold text-red-400" data-testid="text-month-expenses">- R$ {monthTotal.toFixed(2)}</p>
          </div>
        </div>
      </Card>

      {isLoading ? (
        <div className="space-y-3">{[1, 2, 3].map((i) => <Skeleton key={i} className="h-18 rounded-2xl" />)}</div>
      ) : sorted.length === 0 ? (
        <Card className="p-16 text-center border-border/50">
          <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
            <Receipt className="w-8 h-8 text-muted-foreground/40" />
          </div>
          <p className="font-medium text-foreground">Nenhuma despesa registrada</p>
          <p className="text-sm text-muted-foreground mt-1">Registre suas despesas para controlar o fluxo de caixa</p>
        </Card>
      ) : (
        <div className="space-y-2">
          {sorted.map((e, i) => (
            <motion.div
              key={e.id}
              initial={{ opacity: 0, x: -12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03, duration: 0.3 }}
            >
              <Card className="p-4 border-border/50 hover:border-border transition-colors group" data-testid={`card-expense-${e.id}`}>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center flex-shrink-0">
                      <Receipt className="w-4 h-4 text-red-400" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-foreground">{e.description}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{e.date}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full font-medium ${categoryColors[e.category] || categoryColors["Outros"]}`}>
                      <Tag className="w-3 h-3" />
                      {e.category}
                    </span>
                    <span className="text-sm font-bold text-red-400">- R$ {Number(e.amount).toFixed(2)}</span>
                    <Button
                      size="icon"
                      variant="ghost"
                      className="w-8 h-8 rounded-lg text-muted-foreground hover:text-destructive opacity-0 group-hover:opacity-100 transition-all"
                      onClick={() => deleteMutation.mutate(e.id)}
                      data-testid={`button-delete-expense-${e.id}`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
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
