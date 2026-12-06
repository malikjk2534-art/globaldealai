import { useEffect, useState } from 'react';
import {
  Settings as SettingsIcon,
  KeyRound,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Eye,
  EyeOff,
  BellRing,
} from 'lucide-react';
import { getAdminSettings, saveAdminSettings, updateCeoPassword, listPriceAlerts } from '@/lib/ceo';
import { loadApiSettings, saveApiSettings } from '@/lib/rapidapi';
import type { Settings } from '@/types';

type Tab = 'api' | 'alerts' | 'security';

const emptySettings: Settings = {
  rapidapi_key: '',
  rapidapi_host: 'real-time-product-search.p.rapidapi.com',
  amazon_tag: '',
  ebay_camp_id: '',
  aliexpress_tag: '',
  walmart_tag: '',
  temu_tag: '',
};

interface AdminDashboardProps {
  open: boolean;
  onClose: () => void;
}

export default function AdminDashboard({ open, onClose }: AdminDashboardProps) {
  const [tab, setTab] = useState<Tab>('api');
  const [settings, setSettings] = useState<Settings>(emptySettings);
  const [alerts, setAlerts] = useState<{ email: string; product_query: string; created_at: string }[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState<'idle' | 'saved' | 'error'>('idle');
  const [toastMessage, setToastMessage] = useState('Could not save. Please try again.');
  const [showKey, setShowKey] = useState(false);

  // password change state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwStatus, setPwStatus] = useState<'idle' | 'ok' | 'wrong' | 'mismatch' | 'error' | 'short'>('idle');

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    setToast('idle');
    const stored = sessionStorage.getItem('gd_ceo_pw') ?? '';
    // Local values show instantly; server values (saved under this password)
    // take precedence so settings follow the CEO across devices.
    setSettings(loadApiSettings());
    getAdminSettings(stored)
      .then((s) => {
        if (s && (s.rapidapi_key || s.amazon_tag || s.ebay_camp_id || s.aliexpress_tag || s.walmart_tag || s.temu_tag)) {
          const merged = { ...loadApiSettings(), ...s };
          setSettings(merged);
          // Keep the instant-access copy in sync so live search works on any
          // device after the CEO signs in once.
          saveApiSettings(merged);
        }
      })
      .finally(() => setLoading(false));
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSave() {
    setSaving(true);
    setToast('idle');
    const stored = sessionStorage.getItem('gd_ceo_pw') ?? '';
    try {
      // Persist to BOTH local storage (instant, offline) and the database
      // (permanent — survives refresh, republish, and device changes).
      saveApiSettings(settings);
      await saveAdminSettings(stored, settings);
      setToast('saved');
      // Auto-dismiss the green toast after 3 seconds.
      window.setTimeout(() => setToast('idle'), 3000);
    } catch (e) {
      setToastMessage(
        e instanceof Error && e.message
          ? `Save failed: ${e.message}`
          : 'Save failed: could not reach the database. Please try again.',
      );
      setToast('error');
    } finally {
      setSaving(false);
    }
  }

  async function handleChangePassword() {
    if (newPw.length < 8) {
      setPwStatus('short');
      return;
    }
    if (newPw !== confirmPw) {
      setPwStatus('mismatch');
      return;
    }
    const ok = await updateCeoPassword(currentPw, newPw);
    if (ok) {
      sessionStorage.setItem('gd_ceo_pw', newPw);
      setPwStatus('ok');
      setCurrentPw('');
      setNewPw('');
      setConfirmPw('');
    } else {
      setPwStatus('wrong');
    }
  }

  function field(label: string, key: keyof Settings, placeholder: string, type = 'text') {
    return (
      <label className="block">
        <span className="text-sm font-medium text-navy-900">{label}</span>
        <div className="relative mt-1.5">
          <input
            type={type}
            value={settings[key]}
            onChange={(e) => setSettings({ ...settings, [key]: e.target.value })}
            placeholder={placeholder}
            className="w-full rounded-xl border border-navy-900/10 bg-navy-50/50 px-3.5 py-2.5 pr-10 text-sm text-navy-900 placeholder:text-navy-900/30 focus:border-emerald-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
          />
          {key === 'rapidapi_key' && (
            <button
              type="button"
              onClick={() => setShowKey((v) => !v)}
              className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-navy-900/40 hover:text-navy-900"
              aria-label={showKey ? 'Hide key' : 'Show key'}
            >
              {showKey ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}
        </div>
      </label>
    );
  }

  const tabs: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'api', label: 'API Settings', icon: <KeyRound className="h-4 w-4" /> },
    { key: 'alerts', label: 'Price Alerts', icon: <BellRing className="h-4 w-4" /> },
    { key: 'security', label: 'Security', icon: <ShieldCheck className="h-4 w-4" /> },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-0 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Admin dashboard"
    >
      <div
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-navy-900/10 px-6 py-4">
          <h3 className="flex items-center gap-2 font-bold text-navy-900">
            <SettingsIcon className="h-5 w-5 text-emerald-500" />
            CEO Dashboard
          </h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-navy-900/50 transition-colors hover:bg-navy-900/5 hover:text-navy-900"
          >
            ✕
          </button>
        </div>

        <div className="flex gap-1 overflow-x-auto border-b border-navy-900/10 px-6 pt-3">
          {tabs.map((t) => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex shrink-0 items-center gap-1.5 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors ${
                tab === t.key
                  ? 'border-emerald-500 text-emerald-600'
                  : 'border-transparent text-navy-900/50 hover:text-navy-900'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto px-6 py-5">
          {loading ? (
            <div className="flex items-center justify-center py-12 text-navy-900/40">
              <Loader2 className="h-5 w-5 animate-spin" />
            </div>
          ) : tab === 'api' ? (
            <>
              <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 ring-1 ring-amber-500/20">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                <p className="text-sm leading-relaxed text-navy-900/70">
                  Your key is saved directly in this browser (localStorage) so live search works
                  instantly. Anyone with access to this browser profile could read it, so use the
                  dashboard only on trusted devices. The CEO password and alert list remain
                  protected server-side. Until a key is added, the site shows realistic demo
                  products.
                </p>
              </div>
              <div className="space-y-4">
                {field('RapidAPI Key', 'rapidapi_key', 'Paste your RapidAPI key here', showKey ? 'text' : 'password')}
                {field('RapidAPI Host', 'rapidapi_host', 'real-time-product-search.p.rapidapi.com')}
              </div>
              <div>
                <h4 className="text-sm font-semibold text-navy-900">Affiliate Tag IDs</h4>
                <p className="mt-0.5 text-xs text-navy-900/50">
                  Every fetched product link is automatically tagged with your IDs, so purchases
                  earn your commission.
                </p>
                <div className="mt-3 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {field('Amazon Associates Tag', 'amazon_tag', 'yourtag-20')}
                  {field('eBay Campaign ID', 'ebay_camp_id', '1234567')}
                  {field('AliExpress PID', 'aliexpress_tag', 'your_pid')}
                  {field('Walmart Affiliate ID', 'walmart_tag', 'your_id')}
                  {field('Temu Affiliate ID', 'temu_tag', 'your_id')}
                </div>
              </div>
              {toast === 'saved' && (
                <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                  <CheckCircle2 className="h-4 w-4" />
                  Settings Saved! Live search is now active in this browser.
                </p>
              )}
              {toast === 'error' && (
                <p className="flex items-start gap-1.5 text-sm font-medium text-red-500">
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  {toastMessage}
                </p>
              )}
            </>
          ) : tab === 'alerts' ? (
            alerts.length === 0 ? (
              <p className="py-8 text-center text-sm text-navy-900/50">
                No price alert signups yet.
              </p>
            ) : (
              <ul className="divide-y divide-navy-900/5 rounded-2xl ring-1 ring-navy-900/10">
                {alerts.map((a) => (
                  <li key={a.email + a.product_query} className="px-4 py-3">
                    <p className="text-sm font-medium text-navy-900">{a.email}</p>
                    <p className="mt-0.5 text-xs text-navy-900/50">{a.product_query}</p>
                    <p className="mt-0.5 text-xs text-navy-900/30">
                      {new Date(a.created_at).toLocaleString()}
                    </p>
                  </li>
                ))}
              </ul>
            )
          ) : (
            <>
              <div className="space-y-4 rounded-2xl bg-navy-50/60 p-5 ring-1 ring-navy-900/10">
                <h4 className="text-sm font-semibold text-navy-900">Change CEO password</h4>
                {(
                  [
                    ['Current password', currentPw, setCurrentPw],
                    ['New password (min 8 characters)', newPw, setNewPw],
                    ['Confirm new password', confirmPw, setConfirmPw],
                  ] as const
                ).map(([label, value, setter]) => (
                  <label key={label} className="block">
                    <span className="text-sm font-medium text-navy-900">{label}</span>
                    <input
                      type="password"
                      value={value}
                      onChange={(e) => setter(e.target.value)}
                      className="mt-1.5 w-full rounded-xl border border-navy-900/10 bg-white px-3.5 py-2.5 text-sm text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    />
                  </label>
                ))}
                {pwStatus === 'ok' && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-emerald-600">
                    <CheckCircle2 className="h-4 w-4" />
                    Password updated.
                  </p>
                )}
                {pwStatus === 'wrong' && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-red-500">
                    <AlertCircle className="h-4 w-4" />
                    Current password is incorrect.
                  </p>
                )}
                {pwStatus === 'mismatch' && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-red-500">
                    <AlertCircle className="h-4 w-4" />
                    New passwords do not match.
                  </p>
                )}
                {pwStatus === 'short' && (
                  <p className="flex items-center gap-1.5 text-sm font-medium text-red-500">
                    <AlertCircle className="h-4 w-4" />
                    New password must be at least 8 characters.
                  </p>
                )}
                <button
                  onClick={handleChangePassword}
                  className="inline-flex items-center gap-2 rounded-xl bg-navy-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-800"
                >
                  <ShieldCheck className="h-4 w-4" />
                  Update Password
                </button>
              </div>
              <p className="text-xs leading-relaxed text-navy-900/50">
                Access is protected server-side. The password is stored as a bcrypt hash and never
                leaves the database in plaintext. Visitors cannot read your API keys, affiliate
                tags, or the alert list.
              </p>
            </>
          )}
        </div>

        {tab === 'api' && (
          <div className="flex items-center justify-end gap-3 border-t border-navy-900/10 px-6 py-4">
            <button
              onClick={onClose}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-navy-900/60 hover:text-navy-900"
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              disabled={saving || loading}
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md shadow-emerald-500/20 transition-all hover:bg-emerald-400 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              Save Settings
            </button>
          </div>
        )}
      </div>

      {toast === 'saved' && (
        <div
          role="status"
          className="fixed bottom-6 left-1/2 z-[70] flex -translate-x-1/2 items-center gap-2 rounded-full bg-emerald-500 px-5 py-3 text-sm font-semibold text-white shadow-xl shadow-emerald-500/30"
        >
          <CheckCircle2 className="h-4 w-4" />
          Settings Saved!
        </div>
      )}
    </div>
  );
}
