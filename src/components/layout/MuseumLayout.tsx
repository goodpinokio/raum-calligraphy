import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { Download, Maximize, Menu, X } from 'lucide-react';
import { useSiteSettings } from '../../context/useSiteSettings';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const NAV_ITEMS = [
  { to: '/works', label: 'WORKS' },
  { to: '/journal', label: 'JOURNAL' },
  { to: '/about', label: 'ABOUT' },
  { to: '/contact', label: 'CONTACT' },
];

export function MuseumLayout() {
  const { settings, openExhibition } = useSiteSettings();
  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const location = useLocation();
  const mobileOpen = menuOpenPath === location.pathname;

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior });
  }, [location.pathname]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141414]">
      {/* Minimal Sticky Museum Header */}
      <header className="sticky top-0 z-40 bg-[#FAF9F6]/94 backdrop-blur-sm border-b border-[#E6E4DF]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 h-16 flex items-center justify-between">
          <Link to="/" className="group flex items-baseline gap-3">
            <span className="font-display text-2xl sm:text-[26px] font-normal tracking-[0.24em] text-[#141414]">
              {settings.brandName}
            </span>
            <span className="text-[10px] tracking-[0.14em] text-[#6B6965] group-hover:text-[#B22222] transition-colors">
              {settings.brandSubtext}
            </span>
          </Link>

          {/* Right Minimal Navigation */}
          <nav className="hidden md:flex items-center gap-9">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `relative py-1 text-[11px] tracking-[0.24em] uppercase transition-colors ${
                    isActive
                      ? 'text-[#141414] font-medium'
                      : 'text-[#6B6965] hover:text-[#141414]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span className="absolute left-0 right-0 -bottom-0.5 h-[1px] bg-[#B22222]" />
                    )}
                  </>
                )}
              </NavLink>
            ))}

            <button
              type="button"
              onClick={() => openExhibition()}
              className="inline-flex items-center gap-1.5 border border-[#E6E4DF] px-3 py-1.5 text-[10px] tracking-[0.16em] text-[#141414] hover:border-[#141414] hover:bg-[#121212] hover:text-[#FAF9F6] transition-colors cursor-pointer"
            >
              <Maximize className="h-3 w-3" />
              전시관 모드
            </button>

            {installPrompt && (
              <button
                type="button"
                onClick={handleInstallClick}
                className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#6B6965] hover:text-[#B22222] transition-colors cursor-pointer"
              >
                <Download className="h-3 w-3" />
                App
              </button>
            )}
          </nav>

          {/* Mobile Controls */}
          <div className="md:hidden flex items-center gap-2">
            <button
              type="button"
              onClick={() => openExhibition()}
              aria-label="전시관 모드"
              className="border border-[#E6E4DF] px-2.5 py-1 text-[10px] tracking-[0.12em] text-[#141414]"
            >
              전시관 모드
            </button>
            <button
              type="button"
              onClick={() =>
                setMenuOpenPath((prev) =>
                  prev === location.pathname ? null : location.pathname
                )
              }
              aria-label="메뉴 열기"
              className="p-2 -mr-2 text-[#141414] hover:text-[#B22222] transition-colors cursor-pointer"
            >
              {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="md:hidden border-t border-[#E6E4DF] bg-[#FAF9F6] px-6 py-6">
            <nav className="flex flex-col divide-y divide-[#E6E4DF]">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex items-center justify-between py-4 text-xs tracking-[0.24em] uppercase ${
                      isActive ? 'text-[#B22222] font-medium' : 'text-[#141414]'
                    }`
                  }
                >
                  <span>{item.label}</span>
                  <span className="h-1 w-1 rounded-full bg-current opacity-50" />
                </NavLink>
              ))}
              {installPrompt && (
                <button
                  type="button"
                  onClick={handleInstallClick}
                  className="flex items-center justify-between py-4 text-left text-xs tracking-[0.2em] uppercase text-[#141414] cursor-pointer"
                >
                  <span>Install PWA App</span>
                  <Download className="h-3.5 w-3.5 text-[#B22222]" />
                </button>
              )}
              <Link
                to="/admin"
                className="flex items-center justify-between py-4 text-[11px] tracking-[0.22em] text-[#6B6965] uppercase"
              >
                <span>Artist Studio (Admin)</span>
                <span>→</span>
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main className="flex-1">
        <Outlet />
      </main>

      {/* Minimalist Editorial Footer (Dynamic Site Settings) */}
      <footer className="border-t border-[#E6E4DF] bg-[#FAF9F6] text-[#141414]">
        <div className="mx-auto max-w-6xl px-6 sm:px-10 py-14 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-[#E6E4DF]">
            <div className="md:col-span-5 space-y-4">
              <div className="flex items-baseline gap-3">
                <span className="font-display text-2xl tracking-[0.24em] font-normal">
                  {settings.brandName}
                </span>
                <span className="text-xs text-[#6B6965]">{settings.brandSubtext}</span>
              </div>
              <p className="text-xs leading-[1.9] text-[#6B6965] max-w-sm">
                {settings.artistBio}
              </p>
            </div>

            <div className="md:col-span-4 space-y-2 text-xs text-[#6B6965]">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#141414] mb-3">
                Artist &amp; Atelier
              </p>
              <p>{settings.classGuide}</p>
              <p>
                Instagram:{' '}
                <a
                  href={settings.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#141414] hover:text-[#B22222] underline underline-offset-4 transition-colors"
                >
                  {settings.instagramHandle}
                </a>
              </p>
              <p>
                Contact:{' '}
                <a
                  href={`mailto:${settings.contactEmail}`}
                  className="hover:text-[#141414] transition-colors"
                >
                  {settings.contactEmail}
                </a>
              </p>
            </div>

            <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between gap-5">
              <div className="flex flex-wrap gap-6 text-[11px] tracking-[0.18em] uppercase text-[#6B6965]">
                <Link to="/works" className="hover:text-[#B22222] transition-colors">
                  Works
                </Link>
                <Link to="/journal" className="hover:text-[#B22222] transition-colors">
                  Journal
                </Link>
                <Link to="/about" className="hover:text-[#B22222] transition-colors">
                  About
                </Link>
                <Link to="/contact" className="hover:text-[#B22222] transition-colors">
                  Contact
                </Link>
              </div>
              <Link
                to="/admin"
                className="text-[10px] tracking-[0.22em] uppercase text-[#6B6965] hover:text-[#B22222] transition-colors border-b border-transparent hover:border-[#B22222] pb-0.5"
              >
                Curator Admin →
              </Link>
            </div>
          </div>

          <div className="pt-7 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-[11px] text-[#6B6965]">
            <p>
              © 2026 {settings.brandName} — {settings.artistName}. All rights reserved.
            </p>
            <p>Digital Art Book &amp; Contemporary Calligraphy Archive (PWA)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
