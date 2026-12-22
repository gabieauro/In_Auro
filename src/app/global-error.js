'use client';
import { useEffect } from 'react';
import { reportError } from '@/lib/report-error';

// Último recurso: quando até o layout do site quebra.
export default function GlobalError({ error, reset }) {
  useEffect(() => { reportError(error, { kind: 'global' }); }, [error]);
  return (
    <html lang="pt-BR">
      <body style={{ fontFamily: 'system-ui, sans-serif', background: '#F7F3EF', color: '#171717', display: 'grid', placeItems: 'center', minHeight: '100vh', margin: 0 }}>
        <div style={{ maxWidth: 420, textAlign: 'center', padding: 24 }}>
          <h1 style={{ fontSize: 20 }}>O site encontrou um problema</h1>
          <p>Já registramos o erro. Tente de novo em instantes.</p>
          <button type="button" onClick={() => reset()} style={{ marginTop: 12, padding: '10px 16px', borderRadius: 12, background: '#171717', color: '#fff', border: 0, fontWeight: 600 }}>Tentar de novo</button>
        </div>
      </body>
    </html>
  );
}
