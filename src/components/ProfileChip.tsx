/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getCompletion } from '../lib/offer';

// The gold % ring + name + goal shown top-right on every page. Always live %.
export default function ProfileChip() {
  const { student } = useAuth();
  const pct = getCompletion(student).percent;
  const name = student?.name || 'Student';
  const goal = student?.examGoal ? `Goal: ${student.examGoal}${student?.branch ? ` · ${student.branch.replace(/ Engineering$/, '')}` : ''}` : 'Set your goal';
  const dash = (pct / 100) * 100.5;

  return (
    <Link to="/profile" className="flex items-center gap-2.5 bg-white rounded-full pl-1.5 pr-4 py-1.5 border border-slate-200/80 hover:border-slate-300 transition-all shrink-0">
      <div className="relative w-9 h-9">
        <svg viewBox="0 0 36 36" className="w-9 h-9 -rotate-90">
          <circle cx="18" cy="18" r="16" fill="none" stroke="#e8edeb" strokeWidth="3" />
          <circle cx="18" cy="18" r="16" fill="none" stroke="#e8b93a" strokeWidth="3" strokeLinecap="round" strokeDasharray={`${dash} 100.5`} />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-[9px] font-black text-slate-700">{pct}%</span>
      </div>
      <div className="hidden sm:block leading-tight">
        <p className="text-sm font-black text-slate-900">{name}</p>
        <p className="text-[10px] text-slate-400 font-bold">{goal}</p>
      </div>
    </Link>
  );
}
