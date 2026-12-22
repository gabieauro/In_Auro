'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { reportError } from '@/lib/report-error';

// Tela que aparece se uma página quebrar. O erro vai para os logs.
export default function Error({ error, reset }) {
  useEffect(() => { reportError(error, { kind: 'pagina' }); }, [error]);
  return (
    <main className="min-h-screen grid place-items-center gutter py-16 bg-[#F7F3EF]">
      <div className="max-w-md text-center">
        <h1 className="text-xl font-semibold text-slate-900">Algo deu errado nesta tela</h1>
        <p className="mt-2 text-slate-600">Já registramos o problema. Seus dados salvos continuam guardados. Tente de novo; se continuar, recarregue a página.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button type="button" onClick={() => reset()} className="inline-flex rounded-xl bg-[#171717] text-white font-semibold px-4 py-2.5">Tentar de novo</button>
          <Link href="/" className="inline-flex rounded-xl border border-slate-300 bg-white font-semibold px-4 py-2.5 text-slate-800">Ir para o site</Link>
        </div>
      </div>
    </main>
  );
}
