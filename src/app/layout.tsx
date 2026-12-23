import type { Metadata } from 'next';
import { CardMotionEnhancer } from '../components/common/CardMotionEnhancer';
import { QueryProvider } from '../components/providers/QueryProvider';
import '../index.css';

export const metadata: Metadata = {
  title: 'WareFlow — Multi-Tenant Warehouse Management SaaS',
  description:
    'One platform. Multiple warehouse businesses. Complete operational control.',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        <CardMotionEnhancer />
        <QueryProvider>{children}</QueryProvider>
      </body>
    </html>
  );
}
