import { Resend } from 'resend';

async function getCredentials(): Promise<{ apiKey: string; fromEmail: string }> {
  // ── Modo VPS / Produção fora do Replit ──────────────────────
  // Quando RESEND_API_KEY está disponível, usa diretamente.
  if (process.env.RESEND_API_KEY) {
    return {
      apiKey: process.env.RESEND_API_KEY,
      fromEmail: process.env.RESEND_FROM_EMAIL || 'noreply@manicontrol.online',
    };
  }

  // ── Modo Replit (conector gerenciado pela plataforma) ────────
  const hostname = process.env.REPLIT_CONNECTORS_HOSTNAME;
  const xReplitToken = process.env.REPL_IDENTITY
    ? 'repl ' + process.env.REPL_IDENTITY
    : process.env.WEB_REPL_RENEWAL
      ? 'depl ' + process.env.WEB_REPL_RENEWAL
      : null;

  if (!hostname || !xReplitToken) {
    throw new Error(
      'Resend não configurado: defina RESEND_API_KEY no .env ou configure o conector Resend no Replit.'
    );
  }

  const connectionSettings = await fetch(
    'https://' + hostname + '/api/v2/connection?include_secrets=true&connector_names=resend',
    {
      headers: {
        'Accept': 'application/json',
        'X_REPLIT_TOKEN': xReplitToken,
      },
    }
  ).then(res => res.json()).then((data: any) => data.items?.[0]);

  if (!connectionSettings?.settings?.api_key) {
    throw new Error('Resend não conectado no Replit');
  }

  return {
    apiKey: connectionSettings.settings.api_key,
    fromEmail: connectionSettings.settings.from_email || 'noreply@manicontrol.online',
  };
}

export async function getUncachableResendClient() {
  const { apiKey, fromEmail } = await getCredentials();
  return {
    client: new Resend(apiKey),
    fromEmail,
  };
}

export function buildPasswordResetEmail(resetUrl: string, firstName?: string | null): string {
  const name = firstName || 'cliente';
  return `
<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Redefinir Senha - ManiControl</title>
</head>
<body style="margin:0;padding:0;background-color:#f8f4f5;font-family:'Segoe UI',Tahoma,Geneva,Verdana,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f4f5;padding:40px 20px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background-color:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.06);">
          <!-- Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #e11d6d 0%, #be185d 100%);padding:32px 40px;text-align:center;">
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto;">
                <tr>
                  <td style="background-color:rgba(255,255,255,0.2);border-radius:8px;padding:8px 10px;vertical-align:middle;">
                    <span style="color:#ffffff;font-size:18px;">&#9986;</span>
                  </td>
                  <td style="padding-left:12px;vertical-align:middle;">
                    <span style="color:#ffffff;font-size:22px;font-weight:700;letter-spacing:-0.5px;">ManiControl</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:36px 40px 20px;">
              <h1 style="margin:0 0 8px;font-size:22px;font-weight:700;color:#1a1a1a;">Redefinir sua senha</h1>
              <p style="margin:0 0 24px;font-size:15px;color:#666666;line-height:1.6;">
                Ola, <strong>${name}</strong>! Recebemos uma solicitacao para redefinir a senha da sua conta ManiControl.
              </p>
              <p style="margin:0 0 28px;font-size:15px;color:#666666;line-height:1.6;">
                Clique no botao abaixo para criar uma nova senha. Este link expira em <strong>1 hora</strong>.
              </p>
              <!-- CTA Button -->
              <table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 auto 28px;">
                <tr>
                  <td style="background:linear-gradient(135deg, #e11d6d 0%, #be185d 100%);border-radius:8px;">
                    <a href="${resetUrl}" target="_blank" style="display:inline-block;padding:14px 36px;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;letter-spacing:0.3px;">
                      Redefinir minha senha
                    </a>
                  </td>
                </tr>
              </table>
              <p style="margin:0 0 20px;font-size:13px;color:#999999;line-height:1.5;">
                Se voce nao solicitou a redefinicao de senha, ignore este email. Sua conta permanece segura.
              </p>
              <!-- Fallback link -->
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#f8f4f5;border-radius:8px;">
                <tr>
                  <td style="padding:16px 20px;">
                    <p style="margin:0 0 6px;font-size:12px;color:#999999;">Se o botao nao funcionar, copie e cole este link no navegador:</p>
                    <p style="margin:0;font-size:12px;color:#e11d6d;word-break:break-all;">${resetUrl}</p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="padding:24px 40px 32px;border-top:1px solid #f0e8ea;">
              <p style="margin:0 0 4px;font-size:12px;color:#bbbbbb;text-align:center;">
                &copy; 2026 ManiControl - Gestao de Salao Profissional
              </p>
              <p style="margin:0;font-size:11px;color:#cccccc;text-align:center;">
                Este email foi enviado automaticamente. Nao responda a este email.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`.trim();
}
