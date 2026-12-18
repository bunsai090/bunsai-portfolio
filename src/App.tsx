import { Toaster } from 'sonner';
import { ThemeProvider, useTheme } from '@/context/ThemeContext';
import { RouterProvider, useRouter } from '@/context/RouterContext';
import { CommandProvider } from '@/context/CommandContext';
import { PortfolioProvider } from '@/context/PortfolioContext';
import { AtelierShell } from '@/components/layout/AtelierShell';
import { BottomDock } from '@/components/layout/BottomDock';
import { CommandPalette } from '@/components/command/CommandPalette';
import { AtelierPassModal } from '@/components/modals/AtelierPassModal';
import { HomePage } from '@/pages/HomePage';
import { ProjectsPage } from '@/pages/ProjectsPage';
import { LabIndexPage } from '@/pages/LabIndexPage';
import { LabDetailPage } from '@/pages/LabDetailPage';
import { CertificatesPage } from '@/pages/CertificatesPage';
import { IdCardPage } from '@/pages/IdCardPage';
import { AdminPage } from '@/pages/AdminPage';

function RouteView() {
  const { pathname } = useRouter();

  let page = <HomePage />;
  let routeKey = 'home';

  if (pathname === '/projects') {
    page = <ProjectsPage />;
    routeKey = 'projects';
  } else if (pathname === '/lab') {
    page = <LabIndexPage />;
    routeKey = 'lab';
  } else if (pathname.startsWith('/lab/')) {
    const slug = pathname.replace('/lab/', '');
    page = <LabDetailPage slug={slug} />;
    routeKey = `lab-${slug}`;
  } else if (pathname === '/certificates') {
    page = <CertificatesPage />;
    routeKey = 'certificates';
  } else if (pathname === '/id' || pathname === '/pass') {
    page = <IdCardPage />;
    routeKey = 'id';
  } else if (pathname === '/admin' || pathname === '/console') {
    page = <AdminPage />;
    routeKey = 'admin';
  }

  return (
    <div key={routeKey} className="route-enter">
      {page}
    </div>
  );
}

function AppContent() {
  const { theme } = useTheme();

  return (
    <>
      <AtelierShell>
        <RouteView />
      </AtelierShell>
      <BottomDock />
      <CommandPalette />
      <AtelierPassModal />
      <Toaster
        position="bottom-right"
        theme={theme}
        toastOptions={{
          style: {
            background: 'var(--surface)',
            color: 'var(--ink)',
            border: '1px solid var(--border-strong)',
          },
        }}
      />
    </>
  );
}

export function App() {
  return (
    <ThemeProvider>
      <RouterProvider>
        <PortfolioProvider>
          <CommandProvider>
            <AppContent />
          </CommandProvider>
        </PortfolioProvider>
      </RouterProvider>
    </ThemeProvider>
  );
}

export default App;
