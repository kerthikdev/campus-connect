import { useState } from 'react';
import Sidebar from './Sidebar';
import Topbar from './Topbar';

export default function WebLayout({ children }) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="web-layout">
      <Sidebar mobileOpen={mobileOpen} onClose={() => setMobileOpen(false)} />
      <div className="main-content">
        <Topbar onMenuToggle={() => setMobileOpen(true)} />
        <div className="page-content">
          {children}
        </div>
      </div>
    </div>
  );
}
