import { currentSnapshot, databaseConfigured } from '@/lib/directory/server';
import { PublicProvider } from '@/components/public/context';
import { PublicShell } from '@/components/public/shell';
export const revalidate = 60;
export default async function Layout({ children }: { children: React.ReactNode }) {
  const snapshot =
    databaseConfigured() || process.env.QROTECT_REVIEW_MODE === 'sample'
      ? await currentSnapshot()
      : null;
  return (
    <PublicProvider initial={snapshot}>
      <PublicShell>{children}</PublicShell>
    </PublicProvider>
  );
}
