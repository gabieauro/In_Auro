import SharedReport from '@/components/SharedReport';

export const metadata = { title: 'Aprovação e relatório', robots: { index: false } };

export default async function Page({ params }) {
  const { token } = await params;
  return <SharedReport token={token} />;
}
