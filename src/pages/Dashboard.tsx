/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  PlayCircle, ClipboardCheck, FileText, Check, ExternalLink, ArrowRight,
  PartyPopper, Video as VideoIcon,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAll, getWhere } from '../services/dataService';
import { FirestorePdf, FirestorePurchase, FirestoreVideoLecture } from '../types';
import { useSiteSettings } from '../hooks/useSiteSettings';
import { getCompletion } from '../lib/offer';
import OfferBanner from '../components/OfferBanner';
import ProfileChip from '../components/ProfileChip';
import ProfileCompleteModal from '../components/ProfileCompleteModal';

type PdfDoc = FirestorePdf & { id: string };
type VideoDoc = FirestoreVideoLecture & { id: string };
type PurchaseDoc = FirestorePurchase & { id: string };

// Header gradients for the free cards (cycled), matching the mockup.
const FREE_GRADIENTS = [
  'bg-gradient-to-br from-[#1b4d44] to-[#0f3a33]',
  'bg-gradient-to-br from-[#14433b] to-[#0d322c]',
  'bg-gradient-to-br from-[#e8b93a] to-[#c9972a]',
  'bg-gradient-to-br from-[#0f2e29] to-[#0a211d]',
];

export default function Dashboard() {
  const { student, user } = useAuth();
  const settings = useSiteSettings();
  const [showModal, setShowModal] = useState(false);
  const [toast, setToast] = useState(false);
  const [pdfs, setPdfs] = useState<PdfDoc[]>([]);
  const [videos, setVideos] = useState<VideoDoc[]>([]);
  const [purchases, setPurchases] = useState<PurchaseDoc[]>([]);

  const completion = getCompletion(student);
  const goal = student?.examGoal || '';

  useEffect(() => {
    let on = true;
    getAll<FirestorePdf>('pdfs').then((d) => on && setPdfs(d));
    getAll<FirestoreVideoLecture>('videoLectures').then((d) => on && setVideos(d));
    return () => { on = false; };
  }, []);
  useEffect(() => {
    let on = true;
    if (!user) return;
    getWhere<FirestorePurchase>('purchases', 'uid', user.uid).then((d) => on && setPurchases(d.filter((p) => p.status === 'Success')));
    return () => { on = false; };
  }, [user]);

  useEffect(() => {
    if (!student || completion.isComplete) return;
    if (sessionStorage.getItem('gameProfilePopupShown')) return;
    sessionStorage.setItem('gameProfilePopupShown', '1');
    const t = setTimeout(() => setShowModal(true), 600);
    return () => clearTimeout(t);
  }, [student, completion.isComplete]);

  const ownedIds = useMemo(() => new Set(purchases.map((p) => p.pdfId).filter(Boolean)), [purchases]);
  const ownedPdfs = useMemo(() => pdfs.filter((p) => ownedIds.has(p.id)), [pdfs, ownedIds]);

  const freePicks = useMemo(() => {
    const items = [
      ...pdfs.filter((p) => p.isFree === true).map((p) => ({ id: p.id, title: p.title, sub: p.category?.toLowerCase().includes('video') ? 'Free video' : 'Free PDF', kind: 'pdf' as const, to: `/library/${p.id}`, text: `${p.title} ${p.category || ''} ${p.examTag || ''}`.toLowerCase() })),
      ...videos.map((v) => ({ id: v.id, title: v.title, sub: 'Free video', kind: 'video' as const, to: '/free', text: `${v.title} ${v.subtitle || ''} ${v.tag || ''}`.toLowerCase() })),
    ];
    if (completion.isComplete && goal) {
      const g = goal.toLowerCase();
      items.sort((a, b) => Number(b.text.includes(g)) - Number(a.text.includes(g)));
    }
    return items.slice(0, 4);
  }, [pdfs, videos, completion.isComplete, goal]);

  return (
    <div className="space-y-7">
      {/* Greeting */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Welcome back, {student?.name || 'Student'}</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Everything you bought, in three places.</p>
        </div>
        <ProfileChip />
      </div>

      <OfferBanner offerPercent={settings.offerPercent} liveAppLink={settings.liveAppLink} onComplete={() => setShowModal(true)} />

      {/* Three destination cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <DestinationCard
          icon={<PlayCircle size={22} />} iconGold={false}
          title="Courses" opensIn="Opens in the GAME Live App"
          items={[]} ownedCount={0} total={0}
          emptyLabel="Explore courses" emptyHref={settings.liveAppLink}
          doneLabel="Continue on Live App" doneHref={settings.liveAppLink} external
        />
        <DestinationCard
          icon={<ClipboardCheck size={22} />} iconGold={false}
          title="Test Series" opensIn="Opens in the Test Series Portal"
          items={[]} ownedCount={0} total={0}
          emptyLabel="Explore test series" emptyHref={settings.testSeriesLink}
          doneLabel="Open Test Series Portal" doneHref={settings.testSeriesLink} external
        />
        <DestinationCard
          icon={<FileText size={22} />} iconGold
          title="Paid PDFs" opensIn="Opens here, on the website"
          items={ownedPdfs.slice(0, 3).map((p) => ({ title: p.title, sub: 'PDF' }))}
          ownedCount={ownedPdfs.length} total={ownedPdfs.length}
          emptyLabel="Browse Paid PDFs" emptyTo="/paid-pdfs"
          doneLabel="Open Paid PDFs" doneTo="/paid-pdfs"
        />
      </div>

      {/* Free Library row */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-black text-slate-900 text-lg">Free Library <span className="text-slate-400 font-bold text-sm">· {completion.isComplete && goal ? `Picked for ${goal}` : 'Complete profile to personalise'}</span></h3>
          <Link to="/free" className="text-sm font-black text-game-teal hover:underline inline-flex items-center gap-1">Browse all <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {freePicks.map((f, i) => {
            const gold = i % 4 === 2;
            return (
              <Link key={f.kind + f.id} to={f.to} className="card-solid overflow-hidden flex flex-col card-hover">
                <div className={`h-24 flex items-center justify-center ${FREE_GRADIENTS[i % 4]} ${gold ? 'text-[#0f2e29]' : 'text-white/90'}`}>
                  {f.kind === 'video' ? <PlayCircle size={28} /> : <FileText size={28} />}
                </div>
                <div className="p-4 flex flex-col flex-1">
                  <span className="inline-flex w-fit text-[9px] font-black uppercase tracking-widest bg-game-gold/15 text-[#b8860b] px-2 py-0.5 rounded mb-1.5">Free</span>
                  <p className="font-bold text-slate-900 text-sm leading-tight flex-1">{f.title}</p>
                  <p className="text-[11px] text-slate-400 font-bold mt-1">{f.sub}</p>
                  <span className="mt-3 w-full text-center bg-game-teal/5 text-game-teal font-black text-xs py-2.5 rounded-xl">{f.kind === 'video' ? 'Watch' : 'Access free'}</span>
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {showModal && (
        <ProfileCompleteModal offerPercent={settings.offerPercent} onClose={() => setShowModal(false)}
          onSaved={() => { setToast(true); setTimeout(() => setToast(false), 5000); }} />
      )}
      {toast && (
        <div className="fixed bottom-24 lg:bottom-8 left-1/2 -translate-x-1/2 z-[110] bg-game-teal text-white px-5 py-3 rounded-2xl shadow-2xl flex items-center gap-2 font-black text-sm">
          <PartyPopper size={18} className="text-game-gold" /> {settings.offerPercent}% OFF unlocked · 7-day timer started!
        </div>
      )}
    </div>
  );
}

interface CardItem { title: string; sub: string }
function DestinationCard(props: {
  icon: ReactNode; iconGold: boolean; title: string; opensIn: string;
  items: CardItem[]; ownedCount: number; total: number;
  emptyLabel: string; emptyHref?: string; emptyTo?: string;
  doneLabel: string; doneHref?: string; doneTo?: string; external?: boolean;
}) {
  const purchased = props.ownedCount > 0;
  const Btn = () => {
    const label = purchased ? props.doneLabel : props.emptyLabel;
    const cls = purchased ? 'btn-dark' : 'btn-gold';
    const icon = props.external ? <ExternalLink size={15} /> : <ArrowRight size={15} />;
    const content = <>{label} {icon}</>;
    if (purchased ? props.doneTo : props.emptyTo) {
      return <Link to={(purchased ? props.doneTo : props.emptyTo)!} className={cls}>{content}</Link>;
    }
    return <a href={purchased ? props.doneHref : props.emptyHref} target="_blank" rel="noopener noreferrer" className={cls}>{content}</a>;
  };

  return (
    <div className="rounded-2xl bg-forest p-6 flex flex-col min-h-[340px]">
      <div className="flex items-center gap-3 mb-4">
        <div className={`p-2.5 rounded-xl ${props.iconGold ? 'bg-game-gold text-[#0f2e29]' : 'bg-white/10 text-white'}`}>{props.icon}</div>
        <div>
          <h3 className="text-white font-black text-lg leading-none">{props.title}</h3>
          <p className="text-white/45 text-[11px] font-bold mt-1">{props.opensIn}</p>
        </div>
      </div>

      {purchased ? (
        <span className="pill-green w-fit mb-3">{props.ownedCount} purchased</span>
      ) : (
        <span className="inline-flex w-fit items-center gap-1.5 text-[11px] font-black bg-white/10 text-white/60 px-2.5 py-1 rounded-full mb-3">Not purchased yet</span>
      )}

      <div className="flex-1 space-y-2">
        {props.items.map((it, i) => (
          <div key={i} className="flex items-center gap-2 bg-white/5 rounded-xl px-3 py-2.5">
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-white truncate">{it.title}</p>
              <p className="text-[10px] text-white/40 font-bold">{it.sub}</p>
            </div>
            <span className="w-5 h-5 rounded-full bg-game-gold/90 text-[#0f2e29] flex items-center justify-center shrink-0"><Check size={12} strokeWidth={3} /></span>
          </div>
        ))}
        {purchased && props.total > props.items.length && (
          <p className="text-[11px] font-black text-white/40 pl-1 pt-1">+ {props.total - props.items.length} more</p>
        )}
      </div>

      <div className="mt-4"><Btn /></div>
    </div>
  );
}
