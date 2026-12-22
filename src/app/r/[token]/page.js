import SharedReport from '@/components/SharedReport';

export const metadata = { title: 'Aprovação e relatório', robots: { index: false } };

export default function Page({ params }) {
  return <SharedReport token={params.token} />;
}
