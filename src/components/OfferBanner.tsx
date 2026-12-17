/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Gift, Check, MessageCircle, Phone } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getCompletion, getOffer, PROFILE_FIELDS } from '../lib/offer';

// Official GAME Academy contact — WhatsApp claim + call fallback.
const OFFICIAL_WHATSAPP = '919027615394'; // +91 90276 15394
const OFFICIAL_CALL = '9027615394';

interface Props {
  offerPercent: number;
  onComplete: () => void;
}

export default function OfferBanner({ offerPercent, onComplete }: Props) {
  const { student } = useAuth();
  const [now, setNow] = useState(Date.now());
  const completion = getCompletion(student);
  const offer = getOffer(student, now);

  useEffect(() => {
    if (offer.state !== 'active') return;
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, [offer.state]);

  // ===== Unlocked: dark teal banner + countdown =====
  if (offer.state === 'active') {
    const waMsg = [
      `Hi GAME Academy, I have completed my profile on the student portal and I'd like to claim my ${offerPercent}% OFF on courses.`,
      '',
      'My details:',
      `• Name: ${student?.name || '-'}`,
      `• Mobile: ${student?.phoneNumber || '-'}`,
      `• Education: ${student?.education || '-'}`,
      `• Branch: ${student?.branch || '-'}`,
      `• Exam goal: ${student?.examGoal || '-'}`,
      ...(student?.email ? [`• Email: ${student.email}`] : []),
      ...(student?.passingYear ? [`• Passing year: ${student.passingYear}`] : []),
      '',
      'Please help me apply the offer. Thank you!',
    ].join('\n');
    const waUrl = `https://wa.me/${OFFICIAL_WHATSAPP}?text=${encodeURIComponent(waMsg)}`;
    const box = (v: number, l: string) => (
      <div className="text-center min-w-[42px]">
        <div className="text-2xl font-black text-white tabular-nums leading-none">{String(v).padStart(2, '0')}</div>
        <div className="text-[9px] font-black uppercase tracking-widest text-white/45 mt-1">{l}</div>
      </div>
    );
    return (
      <div className="rounded-2xl bg-game-teal p-6 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="flex items-start gap-4">
          <div className="bg-game-gold text-[#0f2e29] p-3 rounded-2xl shrink-0"><Gift size={22} /></div>
          <div>
            <h3 className="text-lg font-black text-white"><span className="text-game-gold">{offerPercent}% OFF</span> unlocked on every paid course</h3>
            <p className="text-sm text-white/65 mt-1 max-w-lg">Tap “Claim {offerPercent}% offer” to send us your details on WhatsApp{offer.msLeft > 0 ? ' — hurry, your offer is live for the next few days.' : ' and our team will apply your discount.'}</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-center gap-5 shrink-0">
          {offer.msLeft > 0 && (
            <div>
              <p className="text-[9px] font-black uppercase tracking-widest text-white/40 mb-1.5">Offer ends in</p>
              <div className="flex items-center gap-3">{box(offer.days, 'Days')}{box(offer.hours, 'Hrs')}{box(offer.minutes, 'Min')}</div>
            </div>
          )}
          <div className="flex items-stretch gap-2.5">
            <a href={waUrl} target="_blank" rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-game-gold text-[#0f2e29] px-5 py-3 rounded-xl font-black text-sm hover:brightness-105 transition-all whitespace-nowrap">
              Claim {offerPercent}% offer <MessageCircle size={16} />
            </a>
            <a href={`tel:${OFFICIAL_CALL}`}
              className="inline-flex items-center justify-center gap-2 bg-white/10 text-white border border-white/20 px-4 py-3 rounded-xl font-black text-sm hover:bg-white/15 transition-all whitespace-nowrap">
              <Phone size={15} /> Call
            </a>
          </div>
        </div>
      </div>
    );
  }

  // ===== Locked: cream dashed banner + 5 chips =====
  return (
    <div className="rounded-2xl border-2 border-dashed border-cream-border bg-cream p-6 sm:p-7">
      <div className="flex items-start gap-4">
        <div className="bg-game-gold text-[#0f2e29] p-3 rounded-2xl shrink-0"><Gift size={22} /></div>
        <div className="flex-1 min-w-0">
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div>
              <h3 className="text-lg font-black text-slate-900">Complete your profile · Unlock <span className="inline-block bg-game-gold text-slate-900 px-1.5 rounded-md">{offerPercent}% OFF</span> on paid courses</h3>
              <p className="text-sm text-slate-500 mt-1 max-w-xl">Takes under 1 minute. Your offer starts the moment you reach 100% and stays active for 7 days. Free study material for your exam is unlocked too.</p>
            </div>
            <div className="flex items-center gap-4 shrink-0">
              <span className="text-xs font-black text-slate-500 whitespace-nowrap">{completion.percent}% DONE</span>
              <button onClick={onComplete}
                className="inline-flex items-center gap-2 bg-[#0a211d] text-white px-5 py-2.5 rounded-xl font-black text-sm hover:brightness-125 transition-all whitespace-nowrap">
                Complete profile <Check size={15} />
              </button>
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4">
            {PROFILE_FIELDS.map((f) => {
              const done = completion.doneKeys.has(f.key as string);
              return (
                <span key={f.key as string}
                  className={`inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full ${
                    done ? 'bg-[#0f2e29] text-white' : 'bg-white text-slate-600 border border-slate-200'
                  }`}>
                  {done && <Check size={12} strokeWidth={3} className="text-game-gold" />} {f.label}
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
