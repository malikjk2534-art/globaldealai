import { useCallback, useEffect, useState } from 'react';
import { BellRing } from 'lucide-react';
import Header from '@/components/Header';
import Hero from '@/components/Hero';
import DealsGrid from '@/components/DealsGrid';
import HowItWorks from '@/components/HowItWorks';
import PriceAlertForm from '@/components/PriceAlertForm';
import ProductDrawer from '@/components/ProductDrawer';
import CeoLogin from '@/components/CeoLogin';
import AdminDashboard from '@/components/AdminDashboard';
import Footer from '@/components/Footer';
import { useProductSearch } from '@/hooks/useProductSearch';
import type { Product } from '@/types';

const CEO_HASH = '#ceo-portal';

function App() {
  const search = useProductSearch();
  const [selected, setSelected] = useState<Product | null>(null);
  const [ceoRequested, setCeoRequested] = useState(false);
  const [ceoUnlocked, setCeoUnlocked] = useState(() => sessionStorage.getItem('gd_ceo') === '1');
  const [dashboardOpen, setDashboardOpen] = useState(false);

  const openDashboard = useCallback(() => {
    if (sessionStorage.getItem('gd_ceo') === '1') {
      setCeoUnlocked(true);
      setDashboardOpen(true);
    } else {
      setCeoRequested(true);
    }
  }, []);

  useEffect(() => {
    const check = () => {
      if (window.location.hash === CEO_HASH) {
        openDashboard();
        window.history.replaceState(null, '', window.location.pathname);
      }
    };
    check();
    window.addEventListener('hashchange', check);
    return () => window.removeEventListener('hashchange', check);
  }, [openDashboard]);

  const scrollToAlert = useCallback(() => {
    document.getElementById('set-alert')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  return (
    <div className="min-h-screen bg-white font-sans text-navy-900 antialiased">
      <Header
        onSetAlert={scrollToAlert}
        searchQuery={search.query}
        onSearchChange={search.setQuery}
        onSubmitSearch={search.submitSearch}
        liveSource={search.source}
      />
      <main>
        <Hero id="hero" />
        <DealsGrid
          products={search.products}
          source={search.source}
          loading={search.loading}
          query={search.query}
          error={search.error}
          hasLiveKey={search.hasLiveKey}
          onQueryChange={search.setQuery}
          onSubmitSearch={search.submitSearch}
          onOpenProduct={setSelected}
        />
        <HowItWorks />
        <section className="relative overflow-hidden bg-gradient-to-br from-navy-900 via-navy-900 to-blue-950 py-16 sm:py-20">
          <div
            aria-hidden
            className="pointer-events-none absolute -left-24 -top-24 h-96 w-96 rounded-full bg-emerald-500/20 blur-3xl"
          />
          <div
            aria-hidden
            className="pointer-events-none absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-sky-500/20 blur-3xl"
          />
          <div className="relative mx-auto max-w-3xl px-4 text-center sm:px-6">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500 shadow-lg shadow-emerald-500/30">
              <BellRing className="h-7 w-7 text-white" />
            </span>
            <h2 className="mt-6 text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Ready to stop overpaying?
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-white/60">
              Drop your email and what you're shopping for. Our AI handles the
              rest — you just open the alert when it pings.
            </p>
            <div className="mt-8">
              <PriceAlertForm compact />
            </div>
          </div>
        </section>
      </main>
      <ProductDrawer product={selected} onClose={() => setSelected(null)} />
      {ceoRequested && (
        <CeoLogin
          onSuccess={() => {
            setCeoRequested(false);
            setCeoUnlocked(true);
            setDashboardOpen(true);
          }}
          onCancel={() => setCeoRequested(false)}
        />
      )}
      {ceoUnlocked && (
        <AdminDashboard open={dashboardOpen} onClose={() => setDashboardOpen(false)} />
      )}
      <Footer onSecretTrigger={openDashboard} />
    </div>
  );
}

export default App;
