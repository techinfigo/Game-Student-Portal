/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { ReactNode } from 'react';
import Sidebar from './Sidebar';
import BottomNav from './BottomNav';
import { motion, AnimatePresence } from 'motion/react';
import { useLocation } from 'react-router-dom';

interface LayoutProps {
  children: ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const isLoginPage = location.pathname === '/login';

  if (isLoginPage) {
    return <main>{children}</main>;
  }

  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top navigation to the main website */}
        <header className="sticky top-0 z-30 bg-forest-deep/95 backdrop-blur border-b border-white/5">
          <nav className="max-w-7xl mx-auto flex items-center gap-1 overflow-x-auto scrollbar-none px-4 md:px-10 py-2.5">
            {[
              { label: 'Courses', href: 'https://www.gameacademy.in/courses' },
              { label: 'Results', href: 'https://www.gameacademy.in/rankers' },
              { label: 'Test Series', href: 'https://www.gameacademy.in/test-series' },
              { label: 'Resources', href: 'https://www.gameacademy.in/resources' },
              { label: 'Job Update', href: 'https://www.gameacademy.in/jobs' },
            ].map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer"
                className="whitespace-nowrap text-xs font-black uppercase tracking-wider text-white/70 hover:text-white hover:bg-white/5 px-3.5 py-2 rounded-lg transition-all">
                {l.label}
              </a>
            ))}
          </nav>
        </header>
        <main className="flex-1 pb-24 lg:pb-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="p-4 md:p-10 max-w-7xl mx-auto w-full"
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
      <BottomNav />
    </div>
  );
}
