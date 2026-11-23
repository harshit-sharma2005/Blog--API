import { useState, useRef } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useGSAP } from '@gsap/react';
import gsap from 'gsap';
import {
  PenLine, LogIn, LogOut, UserCircle, Sun, Moon,
  Menu, X, LayoutDashboard, Shield, ChevronDown, Search,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useScrollDirection } from '../../hooks/useScrollDirection';
import Avatar from '../ui/Avatar';
import Button from '../ui/Button';

export default function Navbar() {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const scrollDirection = useScrollDirection();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const navRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Navbar hide/show animation
  useGSAP(() => {
    if (!navRef.current) return;
    gsap.to(navRef.current, {
      y: scrollDirection === 'down' ? -100 : 0,
      duration: 0.3,
      ease: 'power2.out',
    });
  }, [scrollDirection]);

  // Mobile menu animation
  useGSAP(() => {
    if (!mobileMenuRef.current) return;
    if (mobileOpen) {
      gsap.fromTo(
        mobileMenuRef.current,
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [mobileOpen]);

  const handleLogout = () => {
    logout();
    setProfileOpen(false);
    setMobileOpen(false);
    navigate('/');
  };

  const [navSearch, setNavSearch] = useState('');
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (navSearch.trim()) {
      navigate(`/blog?q=${encodeURIComponent(navSearch.trim())}`);
    } else {
      navigate('/blog');
    }
  };

  const navLinks = [
    { to: '/', label: 'Feed' },
    { to: '/blog', label: 'Explore' },
  ];

  const linkClass = (isActive) =>
    `relative px-3 py-1.5 text-sm font-medium rounded-lg transition-all duration-200 ${
      isActive
        ? 'text-[var(--color-accent)] bg-[var(--color-accent-subtle)] font-semibold'
        : 'text-[var(--color-text-secondary)] hover:text-[var(--color-text)] hover:bg-[var(--color-bg-alt)]'
    }`;

  return (
    <>
      <nav
        ref={navRef}
        className="nav-element sticky top-0 z-50 glass-card border-b border-gray-800/80 px-6 py-3.5 backdrop-blur-xl transition-all duration-300"
      >
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          {/* Left: Logo & Links */}
          <div className="flex items-center gap-6">
            <Link to="/" className="flex items-center gap-3 group">
              <div
                className="w-10 h-10 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-bold text-xl shadow-lg shadow-amber-500/20 transition-transform duration-300 group-hover:scale-105"
              >
                I
              </div>
              <span className="text-2xl font-serif font-bold tracking-tight text-white">
                Inkwell
              </span>
            </Link>

            {/* Desktop Navigation links */}
            <div className="hidden lg:flex items-center gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  className={({ isActive }) => linkClass(isActive)}
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* Center: Global Search Bar */}
          <form
            onSubmit={handleSearchSubmit}
            className="hidden md:flex items-center flex-1 max-w-xs lg:max-w-md relative"
          >
            <div className="relative w-full">
              <input
                type="text"
                placeholder="Search articles, topics, authors..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                className="w-full pl-9 pr-4 py-1.5 text-xs lg:text-sm rounded-full border transition-all duration-200 outline-none"
                style={{
                  backgroundColor: 'var(--color-bg-alt)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
              <svg
                className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
          </form>

          {/* Right: Theme Toggle + Write / Dashboard Buttons */}
          <div className="flex items-center gap-2.5">
            {/* Theme toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 rounded-xl transition-colors hover:bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)]"
              aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>

            {/* Mobile search toggle button */}
            <button
              onClick={() => setMobileSearchOpen(!mobileSearchOpen)}
              className="md:hidden p-2 rounded-xl transition-colors hover:bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)]"
              aria-label="Search"
            >
              <Search size={18} />
            </button>

            {/* Write button matching reference */}
            <Link
              to="/create"
              className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-semibold px-4 py-2 rounded-xl shadow-md shadow-amber-500/20 transition transform hover:-translate-y-0.5 text-sm"
            >
              <PenLine className="w-4 h-4" />
              <span className="hidden sm:inline">Write Post</span>
              <span className="sm:hidden">Write</span>
            </Link>

            {isAuthenticated ? (
              <>
                {/* Dashboard button */}
                <Link to="/dashboard" className="hidden sm:block">
                  <Button size="sm" variant="ghost" icon={LayoutDashboard}>
                    Dashboard
                  </Button>
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-1.5 p-1 rounded-xl transition-colors hover:bg-[var(--color-bg-alt)]"
                    aria-expanded={profileOpen}
                    aria-haspopup="true"
                  >
                    <Avatar firstName={user?.firstName} lastName={user?.lastName} size="sm" />
                    <ChevronDown size={14} className={`transition-transform duration-200 ${profileOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {profileOpen && (
                    <div
                      className="absolute right-0 top-full mt-2 w-56 rounded-2xl overflow-hidden border shadow-2xl animate-fade-in"
                      style={{
                        backgroundColor: 'var(--color-bg-elevated)',
                        borderColor: 'var(--color-border)',
                        zIndex: 'var(--z-dropdown)',
                      }}
                    >
                      <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--color-border)' }}>
                        <p className="text-sm font-semibold truncate">{user?.firstName} {user?.lastName}</p>
                        <p className="text-xs text-[var(--color-text-tertiary)] truncate">@{user?.username}</p>
                      </div>
                      <div className="py-1.5">
                        <Link
                          to="/dashboard"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)]"
                        >
                          <LayoutDashboard size={16} /> Author Dashboard
                        </Link>
                        <Link
                          to="/create"
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)]"
                        >
                          <PenLine size={16} /> Write New Story
                        </Link>
                        <Link
                          to={`/profile/${user?.username}`}
                          onClick={() => setProfileOpen(false)}
                          className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)]"
                        >
                          <UserCircle size={16} /> Public Profile
                        </Link>
                        {isAdmin && (
                          <Link
                            to="/admin"
                            onClick={() => setProfileOpen(false)}
                            className="flex items-center gap-3 px-4 py-2 text-sm transition-colors hover:bg-[var(--color-bg-alt)] text-[var(--color-accent)] font-medium"
                          >
                            <Shield size={16} /> Admin Console
                          </Link>
                        )}
                      </div>
                      <div className="border-t py-1.5" style={{ borderColor: 'var(--color-border)' }}>
                        <button
                          onClick={handleLogout}
                          className="flex items-center gap-3 px-4 py-2 text-sm w-full text-left transition-colors hover:bg-[var(--color-bg-alt)] text-[var(--color-error)]"
                        >
                          <LogOut size={16} /> Sign out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button size="sm" variant="ghost" icon={LogIn}>Log in</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm" variant="accent">Sign up</Button>
                </Link>
              </div>
            )}

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="lg:hidden p-2 rounded-xl transition-colors hover:bg-[var(--color-bg-alt)] text-[var(--color-text-secondary)]"
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile search expandable bar */}
      {mobileSearchOpen && (
        <div className="md:hidden border-b px-4 py-3 animate-fade-in"
          style={{
            backgroundColor: 'var(--color-bg)',
            borderColor: 'var(--color-border)',
            zIndex: 'var(--z-sticky)',
          }}
        >
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              autoFocus
              placeholder="Search articles, topics, authors..."
              value={navSearch}
              onChange={(e) => setNavSearch(e.target.value)}
              className="w-full pl-10 pr-10 py-2.5 text-sm rounded-xl border outline-none transition-all"
              style={{
                backgroundColor: 'var(--color-bg-alt)',
                borderColor: 'var(--color-border)',
                color: 'var(--color-text)',
              }}
            />
            <Search
              size={16}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]"
            />
            <button
              type="button"
              onClick={() => { setMobileSearchOpen(false); setNavSearch(''); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)] hover:text-[var(--color-text)]"
            >
              <X size={15} />
            </button>
          </form>
        </div>
      )}

      {/* Mobile menu */}
      {mobileOpen && (
        <div
          ref={mobileMenuRef}
          className="fixed top-[var(--navbar-height)] left-0 right-0 bottom-0 md:hidden overflow-y-auto border-t"
          style={{
            backgroundColor: 'var(--color-bg)',
            borderColor: 'var(--color-border)',
            zIndex: 'var(--z-sticky)',
          }}
        >
          <div className="container py-6 flex flex-col gap-4">
            {/* Mobile inline search bar */}
            <form onSubmit={(e) => { handleSearchSubmit(e); setMobileOpen(false); }} className="relative">
              <input
                type="text"
                placeholder="Search articles..."
                value={navSearch}
                onChange={(e) => setNavSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border outline-none"
                style={{
                  backgroundColor: 'var(--color-bg-alt)',
                  borderColor: 'var(--color-border)',
                  color: 'var(--color-text)',
                }}
              />
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-text-tertiary)]" />
            </form>

            <hr style={{ borderColor: 'var(--color-border)' }} />
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block py-3 px-4 rounded-lg text-base font-medium transition-colors ${
                    isActive
                      ? 'bg-[var(--color-accent-subtle)] text-[var(--color-accent)]'
                      : 'hover:bg-[var(--color-bg-alt)]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}

            <hr style={{ borderColor: 'var(--color-border)' }} />

            {isAuthenticated ? (
              <>
                <Link to="/create" onClick={() => setMobileOpen(false)}>
                  <Button variant="accent" className="w-full" icon={PenLine}>Write a post</Button>
                </Link>
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 px-4 rounded-lg text-base font-medium transition-colors hover:bg-[var(--color-bg-alt)]"
                >
                  Dashboard
                </Link>
                <Link
                  to={`/profile/${user?.username}`}
                  onClick={() => setMobileOpen(false)}
                  className="block py-3 px-4 rounded-lg text-base font-medium transition-colors hover:bg-[var(--color-bg-alt)]"
                >
                  Profile
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={() => setMobileOpen(false)}
                    className="block py-3 px-4 rounded-lg text-base font-medium transition-colors hover:bg-[var(--color-bg-alt)]"
                  >
                    Admin Panel
                  </Link>
                )}
                <button
                  onClick={handleLogout}
                  className="py-3 px-4 rounded-lg text-base font-medium text-left transition-colors hover:bg-[var(--color-bg-alt)]"
                  style={{ color: 'var(--color-error)' }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <div className="flex flex-col gap-2">
                <Link to="/login" onClick={() => setMobileOpen(false)}>
                  <Button variant="secondary" className="w-full">Log in</Button>
                </Link>
                <Link to="/register" onClick={() => setMobileOpen(false)}>
                  <Button variant="accent" className="w-full">Sign up</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Close profile dropdown on outside click */}
      {profileOpen && (
        <div className="fixed inset-0" style={{ zIndex: 99 }} onClick={() => setProfileOpen(false)} />
      )}
    </>
  );
}
