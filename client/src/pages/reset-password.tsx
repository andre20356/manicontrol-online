import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Scissors, Eye, EyeOff, CheckCircle2, ArrowLeft } from "lucide-react";
import { useSearch } from "wouter";

export default function ResetPassword() {
  const { toast } = useToast();
  const search = useSearch();
  const params = new URLSearchParams(search);
  const token = params.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (password !== confirmPassword) {
      toast({ title: "As senhas nao coincidem", variant: "destructive" });
      return;
    }

    if (password.length < 6) {
      toast({ title: "A senha deve ter pelo menos 6 caracteres", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await apiRequest("POST", "/api/auth/reset-password", { token, password });
      const data = await res.json();
      if (data.success) {
        setSuccess(true);
      } else {
        toast({ title: data.message || "Erro ao redefinir senha", variant: "destructive" });
      }
    } catch (error: any) {
      const msg = error?.message || "Erro ao redefinir senha";
      let parsed = msg;
      try { parsed = JSON.parse(msg)?.message || msg; } catch {}
      toast({ title: parsed, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-14 h-14 rounded-md bg-destructive/10 flex items-center justify-center mx-auto">
            <Scissors className="w-7 h-7 text-destructive" />
          </div>
          <h1 className="text-xl font-semibold">Link invalido</h1>
          <p className="text-sm text-muted-foreground">Este link de recuperacao de senha e invalido ou expirou.</p>
          <a href="/">
            <Button variant="outline" className="w-full" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Voltar ao login
            </Button>
          </a>
        </Card>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-6">
        <Card className="p-8 max-w-sm w-full text-center space-y-4">
          <div className="w-14 h-14 rounded-md bg-green-500/10 flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-7 h-7 text-green-600 dark:text-green-400" />
          </div>
          <h1 className="text-xl font-semibold">Senha redefinida!</h1>
          <p className="text-sm text-muted-foreground">Sua senha foi alterada com sucesso. Voce ja pode fazer login com a nova senha.</p>
          <a href="/">
            <Button className="w-full" data-testid="button-go-login">
              Ir para o login
            </Button>
          </a>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-6">
      <Card className="p-8 max-w-sm w-full space-y-6">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-md bg-primary flex items-center justify-center mx-auto">
            <Scissors className="w-7 h-7 text-primary-foreground" />
          </div>
          <h1 className="font-serif text-2xl font-bold">Redefinir senha</h1>
          <p className="text-sm text-muted-foreground">Digite sua nova senha abaixo</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="new-password">Nova senha</Label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                placeholder="Minimo 6 caracteres"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                data-testid="input-new-password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                tabIndex={-1}
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>
          <div className="space-y-2">
            <Label htmlFor="confirm-password">Confirmar nova senha</Label>
            <Input
              id="confirm-password"
              type={showPassword ? "text" : "password"}
              placeholder="Repita a nova senha"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              minLength={6}
              data-testid="input-confirm-password"
            />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={isSubmitting} data-testid="button-reset-submit">
            {isSubmitting ? "Redefinindo..." : "Redefinir senha"}
          </Button>
        </form>

        <a href="/" className="flex items-center justify-center gap-1 text-sm text-muted-foreground hover:text-foreground">
          <ArrowLeft className="w-3 h-3" /> Voltar ao login
        </a>
      </Card>
    </div>
  );
}
