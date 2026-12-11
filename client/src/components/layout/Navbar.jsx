import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  BarChart2,
  CheckSquare,
  Clock,
  LogOut,
  Menu,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useToast } from '../../hooks/useToast';
import { FocusLogo } from '../common/FocusLogo';
import { ThemeSwitcher } from '../common/ThemeSwitcher';

const NAV_ITEMS = [
  { to: '/', keyHint: '1', label: 'Timer', icon: Clock },
  { to: '/tasks', keyHint: '2', label: 'Tasks', icon: CheckSquare },
  { to: '/progress', keyHint: '3', label: 'Progress', icon: BarChart2 },
  { to: '/settings', keyHint: '4', label: 'Settings', icon: SlidersHorizontal },
];

export function Navbar() {
  const { user, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navContainerRef = useRef(null);
  const itemRefs = useRef([]);
  const [pillStyle, setPillStyle] = useState({ left: 0, width: 0, opacity: 0 });

  const activeIndex = NAV_ITEMS.findIndex((item) =>
    item.to === '/' ? location.pathname === '/' : location.pathname.startsWith(item.to)
  );

  // Measure active tab to glide the pill smoothly
  useLayoutEffect(() => {
    const activeEl = itemRefs.current[activeIndex];
    const containerEl = navContainerRef.current;
    if (!activeEl || !containerEl) {
      setPillStyle((prev) => ({ ...prev, opacity: 0 }));
      return;
    }
    const containerRect = containerEl.getBoundingClientRect();
    const itemRect = activeEl.getBoundingClientRect();
    setPillStyle({
      left: itemRect.left - containerRect.left,
      width: itemRect.width,
      opacity: 1,
    });
  }, [activeIndex, location.pathname]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const tag = e.target?.tagName?.toLowerCase();
      if (
        tag === 'input' ||
        tag === 'textarea' ||
        tag === 'select' ||
        e.target?.isContentEditable
      ) {
        return;
      }
      const match = NAV_ITEMS.find((item) => item.keyHint === e.key);
      if (match) {
        navigate(match.to);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [navigate]);

  const handleLogout = async () => {
    await logout();
    showToast('Signed out of Focus.');
    navigate('/');
  };

  return (
    <div className="sticky top-0 z-40 pt-4 pb-2 px-4 sm:px-6 pointer-events-none">
      {/* Floating Dynamic-Island Top Capsule */}
      <header className="pointer-events-auto mx-auto max-w-6xl rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/85 backdrop-blur-xl px-3 sm:px-4 shadow-[0_8px_32px_rgba(0,0,0,0.08)]">
        <div className="flex h-14 items-center justify-between gap-3">
          {/* Left: Focus Brand */}
          <NavLink
            to="/"
            className="pl-1.5 transition-opacity hover:opacity-85 shrink-0"
          >
            <FocusLogo size={26} />
          </NavLink>

          {/* Center: Gliding Magnetic Pill Navigation */}
          <nav
            ref={navContainerRef}
            aria-label="Primary"
            className="relative hidden md:flex items-center rounded-full bg-[var(--bg-muted)]/75 p-1"
          >
            {/* Animated Sliding Active Pill */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 rounded-full bg-[var(--text-graphite)] shadow-sm transition-all duration-300 ease-out"
              style={{
                left: `${pillStyle.left}px`,
                width: `${pillStyle.width}px`,
                opacity: pillStyle.opacity,
              }}
            >
              <span
                className="absolute -bottom-[3px] left-1/2 -translate-x-1/2 h-[2.5px] w-5 rounded-full"
                style={{
                  backgroundColor: 'var(--accent-pink)',
                  boxShadow: '0 0 8px var(--accent-pink)',
                }}
              />
            </span>

            {NAV_ITEMS.map((item, idx) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.to === '/'}
                  ref={(el) => {
                    itemRefs.current[idx] = el;
                  }}
                  className={({ isActive }) =>
                    `relative z-10 flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors duration-200 ${
                      isActive
                        ? 'text-[var(--control-fg)]'
                        : 'text-[var(--text-olive)] hover:text-[var(--text-graphite)]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          {/* Right: Theme + Auth */}
          <div className="flex items-center gap-2 shrink-0">
            <ThemeSwitcher />

            {user ? (
              <div className="hidden sm:flex items-center gap-2 pl-2 border-l border-[var(--border-subtle)]">
                <div
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--text-graphite)] text-[var(--control-fg)] font-mono-timer text-xs font-bold"
                  title={user.name}
                >
                  {user.avatarInitials || 'ST'}
                </div>
                <span className="hidden lg:inline text-xs font-semibold text-[var(--text-graphite)] max-w-[110px] truncate">
                  {user.name}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  aria-label="Log out"
                  title="Log out"
                  className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-semibold text-[var(--text-olive)] hover:text-[var(--text-graphite)] hover:bg-[var(--bg-muted)] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="hidden sm:flex items-center gap-1.5 pl-2 border-l border-[var(--border-subtle)]">
                <Link
                  to="/login"
                  className="px-3.5 py-2 rounded-full text-xs font-semibold text-[var(--text-olive)] hover:text-[var(--text-graphite)] transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center gap-1 px-4 py-2 rounded-full bg-[var(--text-graphite)] text-[var(--control-fg)] text-xs font-semibold hover:opacity-90 transition-opacity"
                >
                  <span>Get started</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            )}

            {/* Mobile Menu Button */}
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
              className="md:hidden inline-flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border-subtle)] bg-[var(--bg-parchment)] text-[var(--text-graphite)] cursor-pointer"
            >
              {mobileOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Dropdown */}
      {mobileOpen && (
        <div className="pointer-events-auto md:hidden mx-auto max-w-6xl mt-2 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-surface)]/95 backdrop-blur-xl p-3 shadow-xl space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                    isActive
                      ? 'bg-[var(--text-graphite)] text-[var(--control-fg)]'
                      : 'text-[var(--text-olive)] hover:text-[var(--text-graphite)] hover:bg-[var(--bg-muted)]'
                  }`
                }
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {user ? (
            <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] flex items-center justify-between px-3.5 py-1.5">
              <span className="text-sm font-semibold text-[var(--text-graphite)]">
                {user.name}
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-olive)] hover:text-[var(--text-graphite)] cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                Logout
              </button>
            </div>
          ) : (
            <div className="pt-2 mt-2 border-t border-[var(--border-subtle)] flex items-center gap-2 pt-3">
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full border border-[var(--border-strong)] text-xs font-semibold text-[var(--text-graphite)]"
              >
                Sign in
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center py-2.5 rounded-full bg-[var(--text-graphite)] text-xs font-semibold text-[var(--control-fg)]"
              >
                Get started
              </Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
