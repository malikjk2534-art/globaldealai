import { useState } from 'react';
import { Globe2, BellRing, ShoppingBag } from 'lucide-react';
import PriceAlertForm from '@/components/PriceAlertForm';

export default function Hero({ id }: { id?: string }) {
  const [joined, setJoined] = useState(0);

  return (
    <section id={id} className="relative overflow-hidden bg-white">
      <div
        aria-hidden
        className="pointer-events-none absolute -right-40 -top-40 h-[32rem] w-[32rem] rounded-full bg-emerald-100/60 blur-3xl"
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 top-1/2 h-[28rem] w-[28rem] rounded-full bg-sky-100/70 blur-3xl"
      />
      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-1.5 text-sm font-medium text-emerald-700 ring-1 ring-emerald-500/20">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
            </span>
            AI agent scanning 500+ stores right now
          </span>
          <h1 className="mt-6 text-4xl font-extrabold leading-[1.1] tracking-tight text-navy-900 sm:text-5xl lg:text-6xl">
            Never Overpay Again –{' '}
            <span className="bg-gradient-to-r from-emerald-500 to-sky-500 bg-clip-text text-transparent">
              AI Tracks Global Price Drops 24/7
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-navy-900/60">
            Our AI agent watches prices across Amazon, AliExpress, Temu, eBay
            and hundreds of stores worldwide — then alerts you the moment your
            product hits its lowest price ever.
          </p>
        </div>

        <div className="mx-auto mt-10 max-w-3xl" id="set-alert">
          <PriceAlertForm />
          <p className="mt-3 text-center text-xs text-navy-900/40">
            Free forever. No spam. Unsubscribe anytime.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
          {[
            {
              icon: Globe2,
              stat: '500+',
              label: 'Global stores monitored',
            },
            {
              icon: BellRing,
              stat: '1.2M+',
              label: 'Price drops detected daily',
            },
            {
              icon: ShoppingBag,
              stat: '$48',
              label: 'Average saved per shopper',
            },
          ].map(({ icon: Icon, stat, label }) => (
            <div
              key={label}
              className="flex items-center gap-4 rounded-2xl bg-navy-50/70 px-5 py-4 ring-1 ring-navy-900/5"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white text-emerald-600 shadow-sm ring-1 ring-navy-900/5">
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-xl font-bold text-navy-900">{stat}</p>
                <p className="text-sm text-navy-900/50">{label}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
