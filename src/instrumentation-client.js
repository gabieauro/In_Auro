// Roda no navegador antes do site abrir: registra erros que ninguém tratou.
import { reportError } from '@/lib/report-error';

window.addEventListener('error', e => reportError(e.error || e.message, { kind: 'error' }));
window.addEventListener('unhandledrejection', e => reportError(e.reason, { kind: 'promise' }));
