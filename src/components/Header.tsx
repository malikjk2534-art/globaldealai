import { useState } from 'react';
import { Search, Zap, BellRing, Menu, X } from 'lucide-react';

const categories = ['Tech', 'Fashion', 'Home', 'Gaming'];

interface HeaderProps {
  onSetAlert: () => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSubmitSearch: (q: string) => void;
  liveSource: 'demo' | 'rapidapi';
}

export default function Header({
  onSetAlert,
  searchQuery,
  onSearchChange,
  onSubmitSearch,
  liveSource,
}: HeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  const searchForm = (id: string) => (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmitSearch(searchQuery);
        document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth' });
      }}
      className="relative"
      id={id}
    >
      <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-navy-900/40" />
      <input
        type="search"
        value={searchQuery}
        onChange={(e) => onSearchChange(e.target.value)}
        placeholder="Search global deals across Amazon, AliExpress, eBay..."
        className="w-full rounded-full border border-navy-900/10 bg-navy-50/60 py-2.5 pl-10 pr-24 text-sm text-navy-900 placeholder:text-navy-900/40 transition-all focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
      />
      <button
        type="submit"
        className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded-full bg-navy-900 px-4 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-navy-800"
      >
        Search
      </button>
      {liveSource === 'rapidapi' && (
        <span className="pointer-events-none absolute -left-2 -top-2 flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold uppercase text-emerald-700 ring-1 ring-emerald-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
          Live
        </span>
      )}
    </form>
  );

  return (
    <header className="sticky top-0 z-40 border-b border-navy-900/10 bg-white/90 backdrop-blur-md">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center gap-4">
          <a href="#" className="flex shrink-0 items-center gap-2">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500 shadow-md shadow-emerald-500/25">
              <Zap className="h-5 w-5 text-white" />
            </span>
            <span className="hidden text-lg font-bold tracking-tight text-navy-900 sm:inline">
              GlobalDeal <span className="text-emerald-500">AI</span>
            </span>
          </a>

          <div className="hidden max-w-xl flex-1 md:block">{searchForm('header-search-desktop')}</div>

          <nav className="hidden items-center gap-6 lg:flex">
            {categories.map((cat) => (
              <a
                key={cat}
                href="#deals"
                className="text-sm font-medium text-navy-900/70 transition-colors hover:text-emerald-600"
              >
                {cat}
              </a>
            ))}
          </nav>

          <div className="hidden shrink-0 lg:block">
            <button
              onClick={onSetAlert}
              className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/25 transition-all hover:bg-emerald-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2"
            >
              <BellRing className="h-4 w-4" />
              Set Price Alert
            </button>
          </div>

          <button
            className="ml-auto rounded-lg p-2 text-navy-900 lg:hidden"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="border-t border-navy-900/10 bg-white px-4 pb-4 pt-3 lg:hidden">
          <div className="md:hidden">{searchForm('header-search-mobile')}</div>
          <nav className="mt-3 flex flex-col gap-1 md:hidden">
            {categories.map((cat) => (
              <a
                key={cat}
                href="#deals"
                onClick={() => setMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-navy-900/70 hover:bg-navy-50"
              >
                {cat}
              </a>
            ))}
            <button
              onClick={() => {
                setMenuOpen(false);
                onSetAlert();
              }}
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white"
            >
              <BellRing className="h-4 w-4" />
              Set Price Alert
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
