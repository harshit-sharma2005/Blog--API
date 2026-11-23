import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';

/**
 * Main layout wrapper — renders Navbar, page content, and Footer.
 */
export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main
        className="flex-1"
        style={{ paddingTop: 'var(--navbar-height)' }}
      >
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
