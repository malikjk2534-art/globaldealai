import { useState } from 'react';
import { BellRing, Loader2, CheckCircle2, AlertCircle, Link2 } from 'lucide-react';
import { submitPriceAlert } from '@/lib/supabase';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Status = 'idle' | 'loading' | 'success' | 'error';

export default function PriceAlertForm({ compact = false }: { compact?: boolean }) {
  const [email, setEmail] = useState('');
  const [product, setProduct] = useState('');
  const [status, setStatus] = useState<Status>('idle');
  const [message, setMessage] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!EMAIL_RE.test(email.trim())) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }
    if (product.trim().length < 3) {
      setStatus('error');
      setMessage('Please enter a product link or category to watch.');
      return;
    }
    setStatus('loading');
    try {
      await submitPriceAlert(email.trim(), product.trim());
      setStatus('success');
      setMessage('You are set. We will email you the moment the price drops.');
      setEmail('');
      setProduct('');
    } catch {
      setStatus('error');
      setMessage('Something went wrong. Please try again in a moment.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="w-full" noValidate>
      <div
        className={
          compact
            ? 'flex flex-col gap-3 sm:flex-row'
            : 'flex flex-col gap-3 rounded-2xl bg-white p-4 shadow-xl shadow-navy-900/5 ring-1 ring-navy-900/10 sm:flex-row sm:items-center sm:rounded-full sm:py-2 sm:pl-5 sm:pr-2'
        }
      >
        <label className="contents sm:flex-1 sm:border-r sm:border-navy-900/10">
          <span className="sr-only">Email address</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="w-full rounded-lg bg-transparent px-3 py-2.5 text-sm text-navy-900 placeholder:text-navy-900/40 focus:outline-none sm:py-2.5"
          />
        </label>
        <label className="contents sm:flex-1">
          <span className="sr-only">Product link or category</span>
          <div className="flex items-center gap-2 px-3 sm:px-1">
            <Link2 className="h-4 w-4 shrink-0 text-navy-900/40" />
            <input
              type="text"
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              placeholder="Product link or category (e.g. headphones)"
              className="w-full bg-transparent py-2.5 text-sm text-navy-900 placeholder:text-navy-900/40 focus:outline-none"
            />
          </div>
        </label>
        <button
          type="submit"
          disabled={status === 'loading'}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-emerald-500/25 transition-all hover:bg-emerald-400 hover:shadow-emerald-500/35 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-70 sm:rounded-full"
        >
          {status === 'loading' ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <BellRing className="h-4 w-4" />
          )}
          Set Price Alert
        </button>
      </div>
      {status !== 'idle' && status !== 'loading' && (
        <p
          role="status"
          className={`mt-3 flex items-center gap-1.5 text-sm font-medium ${
            status === 'success' ? 'text-emerald-600' : 'text-red-500'
          }`}
        >
          {status === 'success' ? (
            <CheckCircle2 className="h-4 w-4" />
          ) : (
            <AlertCircle className="h-4 w-4" />
          )}
          {message}
        </p>
      )}
    </form>
  );
}
