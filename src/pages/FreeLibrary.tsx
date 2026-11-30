/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, FileText, PlayCircle, Star, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { getAll } from '../services/dataService';
import { FirestorePdf, FirestoreVideoLecture, FirestoreResource } from '../types';
import ProfileChip from '../components/ProfileChip';
import { youtubeThumb } from '../lib/image';

type Kind = 'pdf' | 'video' | 'assignment';
interface Item { id: string; title: string; sub: string; kind: Kind; text: string; to?: string; href?: string; thumb?: string; }

const TABS = ['For my goal', 'PDFs', 'Videos', 'Assignments', 'Strategy', 'All exams'] as const;
type Tab = typeof TABS[number];

const GRADS = [
  'bg-gradient-to-br from-[#1b4d44] to-[#0f3a33]',
  'bg-gradient-to-br from-[#e8b93a] to-[#c9972a]',
  'bg-gradient-to-br from-[#1e5a50] to-[#14433b]',
  'bg-gradient-to-br from-[#122a26] to-[#0a1b18]',
];

function videoLink(v: FirestoreVideoLecture): string {
  if (v.youtubeUrl) return v.youtubeUrl;
  if (v.videoId) return `https://www.youtube.com/watch?v=${v.videoId}`;
  return '#';
}

export default function FreeLibrary() {
  const { student } = useAuth();
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<Tab>('For my goal');
  const [q, setQ] = useState('');
  const goal = student?.examGoal || '';

  useEffect(() => {
    let on = true;
    Promise.all([
      getAll<FirestorePdf>('pdfs'),
      getAll<FirestoreVideoLecture>('videoLectures'),
      getAll<FirestoreResource>('resources'),
    ]).then(([pdfs, videos, resources]) => {
      if (!on) return;
      const list: Item[] = [];
      pdfs.filter((p) => p.isFree === true).forEach((p) =>
        list.push({ id: p.id, title: p.title, sub: `Free PDF · ${p.category || p.examTag || 'Notes'}`, kind: 'pdf', text: `${p.title} ${p.category || ''} ${p.examTag || ''}`.toLowerCase(), to: `/library/${p.id}`, thumb: p.thumbnailUrl || p.thumbnail }));
      videos.forEach((v) =>
        list.push({ id: v.id, title: v.title, sub: `Free video · ${v.subtitle || v.tag || 'Lesson'}`, kind: 'video', text: `${v.title} ${v.subtitle || ''} ${v.tag || ''}`.toLowerCase(), href: videoLink(v), thumb: v.thumbnailUrl || youtubeThumb(v.videoId, v.youtubeUrl) }));
      resources.forEach((r) =>
        list.push({ id: r.id, title: r.title, sub: `Free PDF · ${r.category || r.resourceKind || 'Assignment'}`, kind: 'assignment', text: `${r.title} ${r.category || ''} ${r.resourceKind || ''}`.toLowerCase(), href: r.fileOrLink, thumb: r.image }));
      setItems(list);
      setLoading(false);
    });
    return () => { on = false; };
  }, []);

  const filtered = useMemo(() => {
    let list = items;
    if (tab === 'PDFs') list = list.filter((i) => i.kind === 'pdf');
    else if (tab === 'Videos') list = list.filter((i) => i.kind === 'video');
    else if (tab === 'Assignments') list = list.filter((i) => i.kind === 'assignment' || i.text.includes('assignment'));
    else if (tab === 'Strategy') list = list.filter((i) => i.text.includes('strategy') || i.text.includes('tips') || i.text.includes('crack'));
    else if (tab === 'For my goal' && goal) {
      const g = goal.toLowerCase().split(/[\s/]+/).filter(Boolean);
      const forGoal = list.filter((i) => g.some((w) => i.text.includes(w)));
      if (forGoal.length > 0) list = forGoal;
    }
    if (q.trim()) list = list.filter((i) => i.text.includes(q.trim().toLowerCase()));
    return list;
  }, [items, tab, q, goal]);

  const branch = student?.branch || '';
  const goalLabel = goal ? `${goal}${branch ? ` · ${branch}` : ''}` : 'All exams';

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">Free Library</h2>
          <p className="text-slate-500 font-medium text-sm mt-1">Free study material, sorted for your goal. Nothing here is repeated in Paid PDFs.</p>
        </div>
        <ProfileChip />
      </div>

      {/* Goal strip */}
      <div className="card-solid p-4 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Star size={20} className="text-game-gold shrink-0 fill-game-gold" />
          <div>
            <p className="text-sm font-black text-slate-900">Showing material for: {goalLabel}</p>
            <p className="text-[11px] text-slate-500">Change your branch or goal in Profile and this list re-sorts instantly.</p>
          </div>
        </div>
        <Link to="/profile" className="btn-secondary !py-2 !px-4 !text-xs shrink-0 !rounded-xl">Change goal</Link>
      </div>

      {/* Tabs + search */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button key={t} onClick={() => setTab(t)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${tab === t ? 'bg-[#0f2e29] text-white' : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300'}`}>{t}</button>
          ))}
        </div>
        <div className="relative lg:w-64">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-300" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search free material"
            className="w-full bg-white border border-slate-200 rounded-xl py-2.5 pl-9 pr-3 text-sm font-medium focus:border-game-teal outline-none" />
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-10 w-10 border-b-2 border-game-teal" /></div>
      ) : filtered.length === 0 ? (
        <div className="card-solid p-12 text-center text-slate-400"><p className="font-black text-slate-900">No free material here yet</p><p className="text-sm mt-1">Try another tab or clear the search.</p></div>
      ) : (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {filtered.map((i, idx) => {
            const body = (
              <>
                <div className="relative h-40">
                  {i.thumb ? (
                    <img src={i.thumb} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <div className={`w-full h-full flex items-center justify-center text-white/90 ${GRADS[idx % 4]}`}>{i.kind === 'video' ? <PlayCircle size={32} /> : <FileText size={32} />}</div>
                  )}
                  <span className="absolute top-2.5 left-2.5 text-[9px] font-black uppercase tracking-widest bg-white/95 text-[#b8860b] px-2 py-0.5 rounded shadow-sm">Free</span>
                  {i.kind === 'video' && i.thumb && <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white"><PlayCircle size={34} /></span>}
                </div>
                <div className="p-3.5 flex flex-col flex-1">
                  <p className="font-bold text-slate-900 text-sm leading-snug line-clamp-2 flex-1">{i.title}</p>
                  <p className="text-[11px] text-slate-400 font-bold mt-1.5">{i.sub}</p>
                  <span className="text-game-teal font-black text-xs mt-2.5 inline-flex items-center gap-1">{i.kind === 'video' ? 'Watch' : 'Access free'} <ArrowRight size={13} /></span>
                </div>
              </>
            );
            return i.to
              ? <Link key={i.kind + i.id} to={i.to} className="card-solid overflow-hidden flex flex-col card-hover">{body}</Link>
              : <a key={i.kind + i.id} href={i.href} target="_blank" rel="noopener noreferrer" className="card-solid overflow-hidden flex flex-col card-hover">{body}</a>;
          })}
        </div>
      )}
    </div>
  );
}
