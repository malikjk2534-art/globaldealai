import { useState } from 'react';
import { Lock, Loader2, ShieldCheck, AlertCircle } from 'lucide-react';
import { verifyCeoPassword } from '@/lib/ceo';

export default function CeoLogin({
  onSuccess,
  onCancel,
}: {
  onSuccess: () => void;
  onCancel: () => void;
}) {
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    const ok = await verifyCeoPassword(password);
    setLoading(false);
    if (ok) {
      // Remember the verified password for this tab so subsequent
      // save/load RPCs can authenticate. Cleared when the tab closes.
      sessionStorage.setItem('gd_ceo_pw', password);
      sessionStorage.setItem('gd_ceo', '1');
      onSuccess();
    } else {
      setError('Incorrect password. Access denied.');
      setPassword('');
    }
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur"
      role="dialog"
      aria-modal="true"
      aria-label="CEO login"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-sm rounded-3xl bg-white p-8 shadow-2xl"
      >
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-navy-900">
          <Lock className="h-6 w-6 text-emerald-400" />
        </span>
        <h2 className="mt-5 text-center text-xl font-bold text-navy-900">
          Restricted Area
        </h2>
        <p className="mt-1 text-center text-sm text-navy-900/50">
          CEO access only. Enter your password to continue.
        </p>
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="CEO password"
          autoFocus
          className="mt-5 w-full rounded-xl border border-navy-900/10 bg-navy-50/50 px-4 py-3 text-sm text-navy-900 placeholder:text-navy-900/30 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
        {error && (
          <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-red-500">
            <AlertCircle className="h-4 w-4" />
            {error}
          </p>
        )}
        <button
          type="submit"
          disabled={loading || !password}
          className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-navy-900 px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-navy-800 disabled:opacity-60"
        >
          {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
          Unlock Dashboard
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="mt-3 w-full rounded-xl px-4 py-2.5 text-sm font-medium text-navy-900/50 hover:text-navy-900"
        >
          Back to site
        </button>
      </form>
    </div>
  );
}
