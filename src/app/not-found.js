import Link from 'next/link';
import { Logo } from '@/components/ui';

export const metadata = { title: 'Página não encontrada' };

export default function NotFound() {
  return (
    <main className="min-h-screen grid place-items-center gutter py-16 bg-[#F7F3EF]">
      <div className="max-w-md text-center">
        <Link href="/" aria-label="Página inicial"><Logo /></Link>
        <p className="mt-10 font-display font-extrabold text-6xl text-[#171717]">404</p>
        <h1 className="mt-3 text-xl font-semibold text-slate-900">Esta página não existe</h1>
        <p className="mt-2 text-slate-600">O endereço pode estar incompleto ou a página mudou de lugar. Se você recebeu um link de cliente, peça um link novo para a sua gestora.</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link href="/" className="inline-flex rounded-xl bg-[#171717] text-white font-semibold px-4 py-2.5">Ir para o site</Link>
          <Link href="/entrar" className="inline-flex rounded-xl border border-slate-300 bg-white font-semibold px-4 py-2.5 text-slate-800">Entrar no painel</Link>
        </div>
      </div>
    </main>
  );
}
