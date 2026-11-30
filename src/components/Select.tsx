/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Check } from 'lucide-react';

interface Props {
  value: string;
  onChange: (v: string) => void;
  options: string[];
  placeholder?: string;
}

// Styled dropdown that replaces the plain browser <select>. Matches the portal
// design: rounded field, chevron, a white popover with hover + selected states.
export default function Select({ value, onChange, options, placeholder = 'Select' }: Props) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey); };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button type="button" onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between gap-2 bg-slate-50 border rounded-xl py-2.5 px-3 text-sm font-bold text-left transition-all outline-none ${
          open ? 'border-game-teal ring-2 ring-game-teal/10' : 'border-slate-200 hover:border-slate-300'
        } ${value ? 'text-slate-900' : 'text-slate-400'}`}>
        <span className="truncate">{value || placeholder}</span>
        <ChevronDown size={16} className={`shrink-0 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-30 left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-xl shadow-xl py-1.5 max-h-60 overflow-y-auto">
          {options.map((o) => {
            const selected = o === value;
            return (
              <button key={o} type="button"
                onClick={() => { onChange(o); setOpen(false); }}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-sm font-bold text-left transition-colors ${
                  selected ? 'bg-game-teal/5 text-game-teal' : 'text-slate-700 hover:bg-slate-50'
                }`}>
                <span className="truncate">{o}</span>
                {selected && <Check size={15} strokeWidth={3} className="text-game-teal shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
