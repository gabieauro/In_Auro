import ClientPage from '@/components/ClientPanel';

export default async function Page({ params, searchParams }) {
  const { id } = await params;
  const { aba } = (await searchParams) || {};
  return <ClientPage id={id} initialTab={aba} />;
}
