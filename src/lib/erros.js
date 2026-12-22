// Mensagens de erro em português. O Supabase e o navegador respondem em inglês;
// aqui elas viram frases que a gestora entende. O texto original vai para o console.

const REGRAS = [
  [/invalid login credentials/i, 'E-mail ou senha incorretos.'],
  [/email not confirmed/i, 'Confirme seu e-mail pelo link que enviamos antes de entrar.'],
  [/user already registered|already been registered/i, 'Já existe uma conta com este e-mail. Use "Entrar".'],
  [/password should be at least|password is too short/i, 'Use uma senha com pelo menos 8 caracteres.'],
  [/new password should be different/i, 'A nova senha precisa ser diferente da anterior.'],
  [/weak.?password|password is known to be weak/i, 'Essa senha é fácil de adivinhar. Escolha outra.'],
  [/rate limit|too many requests|over_email_send_rate_limit/i, 'Muitas tentativas seguidas. Espere alguns minutos e tente de novo.'],
  [/for security purposes, you can only request this after (\d+) seconds/i, m => `Por segurança, espere ${m[1]} segundos e tente de novo.`],
  [/unable to validate email|invalid format|email address .* is invalid/i, 'Confira o e-mail: ele parece estar incompleto.'],
  [/signups? not allowed|signup is disabled/i, 'O cadastro de contas está fechado no momento.'],
  [/email link is invalid|otp.*expired|token has expired|invalid.*token/i, 'Este link expirou ou já foi usado. Peça um novo.'],
  [/jwt expired|session.*(expired|missing)|not authenticated|auth session missing/i, 'Sua sessão expirou. Entre de novo.'],
  [/failed to fetch|networkerror|network request failed|load failed/i, 'Sem conexão com o servidor. Confira a internet e tente de novo.'],
  [/row-level security|permission denied/i, 'Você não tem permissão para fazer isso.'],
  [/cliente não encontrado|foreign key/i, 'Esse cliente não foi encontrado na sua conta.'],
  [/limite de clientes/i, m => m.input],
  [/duplicate key|already exists/i, 'Esse registro já existe.'],
  [/timeout|timed out/i, 'O servidor demorou para responder. Tente de novo.'],
];

/** Converte qualquer erro numa frase em português. */
export function traduzErro(err) {
  const msg = typeof err === 'string' ? err : (err && (err.message || err.error_description || err.error)) || String(err || '');
  for (const [re, txt] of REGRAS) {
    const m = msg.match(re);
    if (m) return typeof txt === 'function' ? txt(m) : txt;
  }
  if (msg && typeof console !== 'undefined') console.error('erro sem tradução:', msg);
  // Mensagens nossas já estão em português (têm acento ou "ç"): mostra como vieram.
  if (/[à-úç]/i.test(msg)) return msg;
  return 'Algo deu errado. Tente de novo em instantes.';
}
