import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Home } from 'lucide-react';
import Button from '../components/ui/Button';

export default function NotFound() {
  return (
    <>
      <Helmet>
        <title>404 — Page Not Found — Inkwell</title>
      </Helmet>

      <div className="container flex flex-col items-center justify-center text-center min-h-[calc(100vh-var(--navbar-height)-200px)] py-20">
        {/* Big 404 number */}
        <h1
          className="text-8xl md:text-9xl font-bold mb-4 select-none"
          style={{
            fontFamily: 'var(--font-display)',
            color: 'var(--color-accent)',
            opacity: 0.15,
            lineHeight: 1,
          }}
        >
          404
        </h1>

        <h2
          className="text-2xl md:text-3xl font-bold mb-3 -mt-6"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Page not found
        </h2>

        <p
          className="text-base max-w-md mb-8"
          style={{ color: 'var(--color-text-secondary)', lineHeight: '1.7' }}
        >
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back on track.
        </p>

        <div className="flex items-center gap-3">
          <Link to="/">
            <Button variant="accent" icon={Home}>
              Back to Home
            </Button>
          </Link>
          <Link to="/blog">
            <Button variant="secondary">
              Browse Posts
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}
