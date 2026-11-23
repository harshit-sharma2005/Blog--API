import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer
      className="border-t border-gray-800/80 mt-auto glass-card"
    >
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <div
                className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-600 to-amber-400 flex items-center justify-center text-slate-950 font-bold text-lg shadow-md shadow-amber-500/20"
              >
                I
              </div>
              <span
                className="text-2xl font-serif font-bold text-white tracking-tight"
              >
                Inkwell
              </span>
            </Link>
            <p
              className="text-sm max-w-sm"
              style={{ color: 'var(--color-text-secondary)', lineHeight: '1.7' }}
            >
              A thoughtful space for writers and readers. Share your ideas, explore
              new perspectives, and join a community of curious minds.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>
              Explore
            </h4>
            <div className="flex flex-col gap-2.5">
              <Link to="/blog" className="text-sm transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--color-text-secondary)' }}>
                All Posts
              </Link>
              <Link to="/register" className="text-sm transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--color-text-secondary)' }}>
                Start Writing
              </Link>
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold mb-4 uppercase tracking-wider" style={{ color: 'var(--color-text-tertiary)', fontSize: '11px' }}>
              Account
            </h4>
            <div className="flex flex-col gap-2.5">
              <Link to="/login" className="text-sm transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--color-text-secondary)' }}>
                Log In
              </Link>
              <Link to="/register" className="text-sm transition-colors hover:text-[var(--color-accent)]" style={{ color: 'var(--color-text-secondary)' }}>
                Create Account
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div
          className="mt-10 pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-2"
          style={{ borderColor: 'var(--color-border)' }}
        >
          <p className="text-xs" style={{ color: 'var(--color-text-tertiary)' }}>
            © {CURRENT_YEAR} Inkwell. All rights reserved.
          </p>
          <p className="text-xs flex items-center gap-1" style={{ color: 'var(--color-text-tertiary)' }}>
            Made with <Heart size={12} style={{ color: 'var(--color-accent)' }} /> for the love of writing
          </p>
        </div>
      </div>
    </footer>
  );
}
