import { Sidebar } from '@/components/Sidebar';

// One persistent shell for every signed-in page, so the sidebar stays mounted while you switch tabs.
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: 'var(--bg-page)' }}>
      <Sidebar />
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}
