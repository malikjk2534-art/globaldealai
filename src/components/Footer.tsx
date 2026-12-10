import { useRef, useState } from 'react';
import { ShieldCheck, FileText, Scale, Info, Zap } from 'lucide-react';
import Modal from '@/components/Modal';

type PageKey = 'about' | 'privacy' | 'terms' | 'affiliate';

const pages: Record<
  PageKey,
  { title: string; icon: React.ReactNode; body: React.ReactNode }
> = {
  about: {
    title: 'About Us',
    icon: <Info className="h-5 w-5" />,
    body: (
      <>
        <p>
          GlobalDeal AI was built on a simple belief: nobody should pay more
          than they have to. Every day, millions of price drops happen across
          Amazon, AliExpress, Temu, eBay, and hundreds of other stores — and
          most shoppers never see them.
        </p>
        <p>
          Our AI agent works around the clock, scanning prices across global
          marketplaces in real time, verifying that a deal is genuine, and
          alerting you the instant a product you care about hits its lowest
          price.
        </p>
        <p>
          We are a small, independent team of deal hunters, engineers, and
          data enthusiasts. We do not sell products ourselves — we help you
          find the best place to buy them.
        </p>
      </>
    ),
  },
  privacy: {
    title: 'Privacy Policy',
    icon: <ShieldCheck className="h-5 w-5" />,
    body: (
      <>
        <p>
          Your privacy matters. This policy explains what we collect and how
          we use it.
        </p>
        <p className="font-semibold text-navy-900">What we collect</p>
        <p>
          When you set a price alert, we store the email address you provide
          and the product link or category you ask us to watch. We do not
          collect browsing history, payment details, or any sensitive personal
          information.
        </p>
        <p className="font-semibold text-navy-900">How we use it</p>
        <p>
          We use your email solely to send you price drop alerts for the
          products you requested. We will never sell or share your email with
          third parties for marketing purposes.
        </p>
        <p className="font-semibold text-navy-900">Your choices</p>
        <p>
          You can stop receiving alerts at any time by using the unsubscribe
          link in any email, or by contacting us to delete your data entirely.
        </p>
      </>
    ),
  },
  terms: {
    title: 'Terms of Service',
    icon: <FileText className="h-5 w-5" />,
    body: (
      <>
        <p>
          By using GlobalDeal AI, you agree to the following terms.
        </p>
        <p className="font-semibold text-navy-900">The service</p>
        <p>
          GlobalDeal AI provides price tracking and alert notifications for
          products sold on third-party marketplaces. We do not sell, ship, or
          fulfill any products ourselves. All purchases happen directly
          between you and the store.
        </p>
        <p className="font-semibold text-navy-900">Accuracy</p>
        <p>
          Prices and availability change rapidly on marketplaces. While we
          work hard to keep deals accurate, we cannot guarantee that a
          displayed price is still valid at the moment you click through.
          The price shown at the store's checkout is the price that applies.
        </p>
        <p className="font-semibold text-navy-900">Acceptable use</p>
        <p>
          You agree not to misuse the service, including submitting false
          information, attempting to disrupt our systems, or using automated
          tools to scrape our data.
        </p>
        <p className="font-semibold text-navy-900">Liability</p>
        <p>
          The service is provided "as is" without warranties of any kind. We
          are not liable for losses arising from purchases made with third
          party stores.
        </p>
      </>
    ),
  },
  affiliate: {
    title: 'Affiliate Disclosure',
    icon: <Scale className="h-5 w-5" />,
    body: (
      <>
        <p>
          GlobalDeal AI is a participant in affiliate programs, including the
          Amazon Associates Program and similar programs run by AliExpress,
          Temu, eBay, and other marketplaces.
        </p>
        <p className="font-semibold text-navy-900">
          We may earn a commission from qualifying purchases
        </p>
        <p>
          When you click "Grab Deal" and make a purchase, we may earn a small
          commission from the store at no additional cost to you. This is how
          we keep the service free.
        </p>
        <p>
          Commissions never influence our price rankings or which deals we
          show you. Our AI tracks and highlights the lowest genuine prices
          regardless of whether a purchase earns us a commission.
        </p>
      </>
    ),
  },
};

const footerLinks: { key: PageKey; label: string }[] = [
  { key: 'about', label: 'About Us' },
  { key: 'privacy', label: 'Privacy Policy' },
  { key: 'terms', label: 'Terms of Service' },
  { key: 'affiliate', label: 'Affiliate Disclosure' },
];

interface FooterProps {
  onSecretTrigger: () => void;
}

export default function Footer({ onSecretTrigger }: FooterProps) {
  const [openPage, setOpenPage] = useState<PageKey | null>(null);
  const clickCount = useRef(0);
  const active = openPage ? pages[openPage] : null;

  function handleCopyrightClick() {
    clickCount.current += 1;
    if (clickCount.current >= 5) {
      clickCount.current = 0;
      onSecretTrigger();
    }
  }

  return (
    <footer className="bg-navy-900 text-white">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500">
                <Zap className="h-5 w-5 text-white" />
              </span>
              <span className="text-lg font-bold tracking-tight">
                GlobalDeal <span className="text-emerald-400">AI</span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-white/60">
              AI-powered price tracking across the world's biggest stores.
              Never overpay again.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/50">
              Legal
            </h4>
            <ul className="mt-4 space-y-2.5">
              {footerLinks.map((link) => (
                <li key={link.key}>
                  <button
                    onClick={() => setOpenPage(link.key)}
                    className="text-sm text-white/70 transition-colors hover:text-emerald-400"
                  >
                    {link.label}
                  </button>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white/50">
              Categories
            </h4>
            <ul className="mt-4 space-y-2.5 text-sm text-white/70">
              <li>Tech</li>
              <li>Fashion</li>
              <li>Home</li>
              <li>Gaming</li>
            </ul>
          </div>
        </div>
        <p className="mt-12 border-t border-white/10 pt-6 text-xs leading-relaxed text-white/40">
          As an affiliate, GlobalDeal AI may earn a commission from qualifying
          purchases made through links on this site, at no additional cost to
          you. Product prices and availability are accurate as of the time
          shown and are subject to change.
        </p>
        <div
  onClick={handleCopyrightClick}
  className="mt-4 flex flex-wrap items-center justify-between gap-3 cursor-default select-none text-xs text-white/40"
>
  <p>&copy; {new Date().getFullYear()} GlobalDeal AI. All rights reserved.</p>
  <div className="flex items-center gap-2 text-white/70">
    <span className="flex h-6 w-6 items-center justify-center rounded-md bg-emerald-500/20 font-bold text-emerald-400 border border-emerald-500/30">
      MM
    </span>
    <span>Created &amp; Managed by <strong className="text-white font-medium">Malik Munsif</strong></span>
  </div>
</div>

      </div>

      <Modal
        title={active?.title ?? ''}
        open={openPage !== null}
        onClose={() => setOpenPage(null)}
      >
        <div className="flex items-center gap-2 text-emerald-600">
          {active?.icon}
        </div>
        {active?.body}
      </Modal>
    </footer>
  );
}
