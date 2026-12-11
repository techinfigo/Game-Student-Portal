/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, FileText, Gift, User, LogOut } from 'lucide-react';
import { useBranding } from '../hooks/useBranding';
import { useAuth } from '../context/AuthContext';
import { getWhere } from '../services/dataService';
import { FirestorePurchase } from '../types';

// 4 items, no repeats (FINAL brief).
const navItems = [
  { name: 'Dashboard', path: '/', icon: Home },
  { name: 'Paid PDFs', path: '/paid-pdfs', icon: FileText, badge: 'owned' as const },
  { name: 'Free Library', path: '/free', icon: Gift, tag: 'FREE' as const },
  { name: 'Profile', path: '/profile', icon: User },
];

export default function Sidebar() {
  const { logoUrl } = useBranding();
  const { logout, user } = useAuth();
  const navigate = useNavigate();
  const [ownedCount, setOwnedCount] = useState<number | null>(null);
  const [failedLogoUrl, setFailedLogoUrl] = useState<string | null>(null);

  useEffect(() => {
    let on = true;
    if (!user) { setOwnedCount(null); return; }
    getWhere<FirestorePurchase>('purchases', 'uid', user.uid).then((rows) => {
      if (on) setOwnedCount(rows.filter((r) => r.status === 'Success').length);
    });
    return () => { on = false; };
  }, [user]);

  const websiteUrl = 'https://www.gameacademy.in';
  const trimmedLogoUrl = logoUrl.trim();
  const showLogoImage = trimmedLogoUrl !== '' && failedLogoUrl !== trimmedLogoUrl;

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="hidden lg:flex flex-col w-64 bg-forest-deep h-screen sticky top-0">
      {/* Logo */}
      <div className="px-6 pt-6 pb-4">
        <a href={websiteUrl} aria-label="GAME Academy home" className="flex items-center gap-2.5">
          {showLogoImage ? (
            <img src={trimmedLogoUrl} alt="GAME" className="h-9 w-auto object-contain" onError={() => setFailedLogoUrl(trimmedLogoUrl)} />
          ) : (
            <>
              <span className="w-9 h-9 rounded-lg bg-black flex items-center justify-center text-game-gold font-black">G</span>
              <span className="leading-none">
                <span className="block text-lg font-black text-white tracking-tight">G<span className="text-game-gold">A</span>ME</span>
                <span className="block text-[7px] font-black tracking-[0.25em] text-white/50 mt-0.5">THE WINNER'S CHOICE</span>
              </span>
            </>
          )}
        </a>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3.5 mt-2 space-y-1.5">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            end={item.path === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-game-gold text-[#0f2e29] font-black shadow-md shadow-black/20'
                  : 'text-white/55 hover:bg-white/5 hover:text-white font-bold'
              }`
            }
          >
            <item.icon size={18} className="shrink-0" />
            <span className="text-sm tracking-tight flex-1">{item.name}</span>
            {item.badge === 'owned' && ownedCount != null && ownedCount > 0 && (
              <span className="text-[10px] font-black bg-black/15 text-current px-1.5 py-0.5 rounded-md min-w-[20px] text-center">{ownedCount}</span>
            )}
            {item.tag === 'FREE' && (
              <span className="text-[8px] font-black tracking-widest bg-game-gold/20 text-game-gold px-1.5 py-0.5 rounded">FREE</span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Need help card */}
      <div className="px-4 pb-3">
        <div className="bg-white/5 rounded-2xl p-4">
          <p className="text-sm font-black text-white">Need help?</p>
          <p className="text-[11px] text-white/45 font-medium mt-1 leading-relaxed">
            Call <a href="tel:9027615394" className="hover:text-white">9027615394</a> · <a href="tel:7668518602" className="hover:text-white">7668518602</a><br />
            <a href="mailto:info@gameacademy.in" className="hover:text-white">info@gameacademy.in</a><br />
            www.gameacademy.in
          </p>
        </div>
      </div>

      {/* Logout */}
      <div className="px-4 pb-6 pt-1 border-t border-white/5 mx-2">
        <button onClick={handleLogout}
          className="flex items-center gap-3 w-full px-4 py-3 rounded-xl text-white/50 hover:text-white hover:bg-white/5 transition-all text-sm font-bold">
          <LogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );
}
