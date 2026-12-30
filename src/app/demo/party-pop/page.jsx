import { PartyPop } from '@/components/templates/PartyPop';
import { partyPopDemoData } from '@/components/demo/partyPopDemoData';

export const metadata = {
  title: 'Party Pop Demo — Momently',
  robots: { index: false, follow: false },
};

export default function PartyPopDemoPage() {
  return <PartyPop {...partyPopDemoData} />;
}