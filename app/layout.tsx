import './globals.css';
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { QueryProvider } from '@/providers/QueryProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { Toaster } from '@/components/ui/sonner';
import { ErrorBoundary } from '@/components/ErrorBoundary';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Orkestra Platform - Test Automation & CI/CD Orchestration',
  description: 'Advanced test automation platform with GitLab integration, flow orchestration, and comprehensive reporting.',
  keywords: 'test automation, CI/CD, GitLab, flow orchestration, testing platform',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider>
          <QueryProvider>
            <ErrorBoundary>
              <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/20">
                <Sidebar />
                <div className="ml-20 lg:ml-[280px] transition-all duration-300">
                  <Topbar />
                  <main className="p-6">
                    {children}
                  </main>
                </div>
              </div>
              <Toaster />
            </ErrorBoundary>
          </QueryProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}