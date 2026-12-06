import { Radar, BellRing, ShoppingBag } from 'lucide-react';

const steps = [
  {
    number: '01',
    icon: Radar,
    title: 'AI Scans Global Stores',
    description:
      'Our agent continuously monitors prices across Amazon, AliExpress, Temu, eBay, and hundreds of international marketplaces, learning each product\'s true price history.',
  },
  {
    number: '02',
    icon: BellRing,
    title: 'Instant Price Drop Alerts',
    description:
      'The moment a product you\'re watching hits its lowest price, you get a real-time alert by email — no refresh, no checking, no missed deals.',
  },
  {
    number: '03',
    icon: ShoppingBag,
    title: 'Shop & Save Directly',
    description:
      'Click through and buy at the best price from the store itself. No markups, no hidden fees — you keep the savings on every purchase.',
  },
];

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wider text-emerald-600">
            How it works
          </span>
          <h2 className="mt-1 text-3xl font-bold tracking-tight text-navy-900 sm:text-4xl">
            How Our AI Agent Works
          </h2>
          <p className="mt-3 text-navy-900/60">
            Three steps between you and the best price on the planet.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6 lg:gap-10">
          {steps.map(({ number, icon: Icon, title, description }, i) => (
            <div key={number} className="relative flex flex-col items-center text-center">
              {i < steps.length - 1 && (
                <div
                  aria-hidden
                  className="absolute left-[calc(50%+3.5rem)] top-10 hidden w-[calc(100%-7rem)] border-t-2 border-dashed border-navy-900/10 md:block"
                />
              )}
              <div className="relative">
                <span className="flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-emerald-500 to-sky-500 shadow-lg shadow-emerald-500/20">
                  <Icon className="h-9 w-9 text-white" />
                </span>
                <span className="absolute -right-2 -top-2 flex h-7 w-7 items-center justify-center rounded-full bg-navy-900 text-xs font-bold text-white ring-4 ring-white">
                  {number}
                </span>
              </div>
              <h3 className="mt-5 text-lg font-semibold text-navy-900">{title}</h3>
              <p className="mt-2 max-w-xs text-sm leading-relaxed text-navy-900/60">
                {description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
