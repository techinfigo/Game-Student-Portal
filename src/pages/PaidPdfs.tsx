/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { FileText, Lock, ExternalLink, CheckCircle2, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAll, getWhere } from '../services/dataService';
import { FirestorePdf, FirestorePurchase } from '../types';
import { useSiteSettings } from '../hooks/useSiteSettings';
import ProfileChip from '../components/ProfileChip';
import BuyModal from '../components/BuyModal';
import type { BuyStatus } from '../services/paymentService';

type PdfDoc = FirestorePdf & { id: string };
type PurchaseDoc = FirestorePurchase & { id: string };

const CHIPS = ['All', 'Notes', 'Formula Sheets', 'Question Banks'] as const;
type Chip = typeof CHIPS[number];

const GRADS = [
  'bg-gradient-to-br from-[#1b4d44] to-[#0f3a33]',
  'bg-gradient-to-br from-[#e8b93a] to-[#c9972a]',
  'bg-gradient-to-br from-[#1e5a50] to-[#14433b]',
  'bg-gradient-to-br from-[#122a26] to-[#0a1b18]',
];

function kindOf(p: PdfDoc): Chip {
  const s = `${p.category || ''} ${p.title || ''}`.toLowerCase();
  if (s.includes('formula')) return 'Formula Sheets';
  if (s.includes('question') || s.includes('pyq') || s.includes('bank')) return 'Question Banks';
  return 'Notes';
}

export default function PaidPdfs() {
  const { user } = useAuth();
  const settings = useSiteSettings();
  const [pdfs, setPdfs] = useState<PdfDoc[]>([]);
  const [purchases, setPurchases] = useState<PurchaseDoc[]>([]);
  const [extraOwned, setExtraOwned] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [chip, setChip] = useState<Chip>('All');
  const [buyTarget, setBuyTarget] = useState<PdfDoc | null>(null);
  const [paidTitle, setPaidTitle] = useState<string | null>(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const [autoBuyDone, setAutoBuyDone] = useState(false);

  useEffect(() => {
    let on = true;
    getAll<FirestorePdf>('pdfs').then((d) => { if (on) { setPdfs(d); setLoading(false); } });
    return () => { on = false; };
  }, []);
  useEffect(() => {
    let on = true;
    if (!user) return;
    getWhere<FirestorePurchase>('purchases', 'uid', user.uid).then((d) => on && setPurchases(d.filter((p) => p.status === 'Success')));
    return () => { on = false; };
  }, [user]);

  const ownedIds = useMemo(() => {
    const s = new Set(purchases.map((p) => p.pdfId).filter(Boolean));
    extraOwned.forEach((id) => s.add(id));
    return s;
  }, [purchases, extraOwned]);
  const owned = useMemo(() => pdfs.filter((p) => ownedIds.has(p.id)), [pdfs, ownedIds]);
  const locked = useMemo(() => pdfs.filter((p) => p.isFree !== true && !ownedIds.has(p.id)), [pdfs, ownedIds]);

  // Website "Get Access" deep link ?buy=<id> opens the in-portal buy dialog.
  useEffect(() => {
    if (autoBuyDone || pdfs.length === 0) return;
    const buyId = searchParams.get('buy');
    if (buyId) {
      const t = pdfs.find((p) => p.id === buyId);
      if (t && !ownedIds.has(t.id) && t.isFree !== true) setBuyTarget(t);
      searchParams.delete('buy');
      setSearchParams(searchParams, { replace: true });
    }
    setAutoBuyDone(true);
  }, [searchParams, pdfs, ownedIds, autoBuyDone, setSearchParams]);

  const onBuyResult = (status: BuyStatus) => {
    if (buyTarget && (status === 'paid' || status === 'already_owned')) setExtraOwned((prev) => new Set(prev).add(buyTarget.id));
    // Show a thank-you confirmation after a successful payment.
    if (buyTarget && status === 'paid') setPaidTitle(buyTarget.title);
    setBuyTarget(null);
  };

  const match = (p: PdfDoc) => chip === 'All' || kindOf(p) === chip;
  const ownedF = owned.filter(match);
  const lockedF = locked.filter(match);

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Paid PDFs</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Notes, formula sheets and question banks you bought. Courses and test series open from the Dashboard.</p>
        </div>
        <ProfileChip />
      </div>

      <div className="flex flex-wrap gap-2">
        {CHIPS.map((c) => (
          <button key={c} onClick={() => setChip(c)}
            className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${chip === c ? 'bg-[#0f2e29] text-white' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'}`}>{c}</button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-game-teal" /></div>
      ) : (
        <>
          {/* Owned */}
          <section>
            <p className="label-caps !text-[10px] mb-3">You own · {owned.length}</p>
            {ownedF.length === 0 ? (
              <div className="card-solid p-12 text-center text-slate-400"><FileText size={32} className="mx-auto text-slate-200 mb-3" /><p className="font-black text-slate-900">Nothing here yet{chip !== 'All' ? ` in ${chip}` : ''}</p><p className="text-sm mt-1">Pick something below to add next.</p></div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {ownedF.map((p, i) => (
                  <div key={p.id} className="card-solid overflow-hidden flex flex-col">
                    <div className="relative h-44">
                      {(p.thumbnailUrl || p.thumbnail) ? (
                        <img src={p.thumbnailUrl || p.thumbnail} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      ) : (
                        <div className={`w-full h-full flex items-center justify-center text-white/90 ${GRADS[i % 4]}`}><FileText size={38} /></div>
                      )}
                      <span className="absolute top-2.5 left-2.5 pill-green !text-[9px] !px-2 !py-0.5 shadow-sm">Owned</span>
                    </div>
                    <div className="p-3.5 flex flex-col flex-1">
                      <p className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 flex-1">{p.title}</p>
                      <p className="text-[11px] text-slate-400 font-bold mt-1.5 mb-3">PDF · {p.examTag || p.category || 'SSC JE / RRB JE'}</p>
                      <Link to={`/library/${p.id}`} className="btn-dark !py-2.5">Open</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Not purchased */}
          {lockedF.length > 0 && (
            <section>
              <p className="label-caps !text-[10px] mb-3">Not purchased · Add next</p>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {lockedF.slice(0, 8).map((p) => (
                  <div key={p.id} className="card-solid overflow-hidden flex flex-col">
                    <div className="relative h-40">
                      {(p.thumbnailUrl || p.thumbnail) ? (
                        <>
                          <img src={p.thumbnailUrl || p.thumbnail} alt="" className="w-full h-full object-cover grayscale opacity-60" referrerPolicy="no-referrer" />
                          <div className="absolute inset-0 bg-black/20" />
                        </>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-[#2a3b38] to-[#1c2a27] flex items-center justify-center text-white/40"><FileText size={34} /></div>
                      )}
                      <span className="absolute top-2.5 left-2.5 text-[9px] font-black uppercase tracking-widest bg-white/90 text-slate-500 px-2 py-0.5 rounded shadow-sm">Not purchased</span>
                      <span className="absolute top-2.5 right-2.5 bg-black/50 text-white p-1 rounded-md"><Lock size={12} /></span>
                    </div>
                    <div className="p-3.5 flex flex-col flex-1">
                      <p className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 flex-1">{p.title}</p>
                      <p className="text-[11px] text-slate-400 font-bold mt-1.5 mb-3">{kindOf(p) === 'Notes' ? 'PDF' : 'PDF bundle'}</p>
                      <a href={settings.liveAppLink} target="_blank" rel="noopener noreferrer" className="btn-gold !text-xs !py-2.5">Unlock on GAME Live App <ExternalLink size={12} /></a>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}

      {buyTarget && <BuyModal pdf={{ id: buyTarget.id, title: buyTarget.title, price: buyTarget.price }} onClose={() => setBuyTarget(null)} onResult={onBuyResult} />}

      {/* Thank-you confirmation after a successful payment */}
      {paidTitle && (
        <div className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4" onClick={() => setPaidTitle(null)}>
          <div className="relative bg-white w-full sm:max-w-sm rounded-t-3xl sm:rounded-3xl p-7 text-center shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <button onClick={() => setPaidTitle(null)} aria-label="Close" className="absolute right-4 top-4 text-slate-300 hover:text-slate-600"><X size={20} /></button>
            <div className="w-16 h-16 rounded-full bg-game-teal/10 text-game-teal flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={34} />
            </div>
            <h3 className="text-xl font-black text-slate-900">Payment successful 🎉</h3>
            <p className="text-sm text-slate-500 mt-2">Thank you! <span className="font-bold text-slate-700">{paidTitle}</span> is now unlocked and saved in your library.</p>
            <button
              onClick={() => setPaidTitle(null)}
              className="mt-6 w-full bg-game-gold text-[#0f2e29] font-black text-sm py-3 rounded-xl hover:brightness-105 transition-all"
            >
              View in My Downloads
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
