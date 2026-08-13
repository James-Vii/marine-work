import './globals.css';
import { AuthProvider } from '@/context/AuthContext';
import { StickyUserSwitcher } from '@/components/StickyUserSwitcher';

export const metadata = {
  title: 'VesselOps Dashboard',
  description: 'Vessel Work Order & Crew Management',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-slate-50 min-h-screen text-slate-900 font-sans antialiased">
        <AuthProvider>
          <StickyUserSwitcher />
          <main>{children}</main>
        </AuthProvider>
      </body>
    </html>
  );
}