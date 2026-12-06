import { ChevronDown } from 'lucide-react';
import { REGIONS, type RegionId } from '@/lib/regions';

interface RegionSelectProps {
  id: string;
  value: RegionId;
  onChange: (region: RegionId) => void;
}

export default function RegionSelect({ id, value, onChange }: RegionSelectProps) {
  const current = REGIONS.find((r) => r.id === value);
  return (
    <label className="relative block shrink-0" title={current?.name ?? 'Country or region'}>
      <span className="sr-only">Country or region</span>
      <select
        id={id}
        value={value}
        onChange={(e) => onChange(e.target.value as RegionId)}
        className="h-10 appearance-none rounded-full border border-navy-900/10 bg-white py-2 pl-3 pr-8 text-sm font-semibold text-navy-900 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
      >
        {REGIONS.map((r) => (
          <option key={r.id} value={r.id} title={r.name}>
            {r.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-navy-900/40" />
    </label>
  );
}
