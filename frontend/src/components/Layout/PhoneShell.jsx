import React from 'react';

export default function PhoneShell({ children }) {
  return (
    <div id="desktop-bg">
      <div id="phone-shell">
        <div id="phone-screen">
          <StatusBar />
          {children}
        </div>
      </div>
      <div id="desktop-info">
        <div className="desktop-logo">
          <svg width="36" height="36" viewBox="0 0 36 36" fill="none">
            <circle cx="18" cy="18" r="18" fill="#2D5BFF"/>
            <path d="M10 22L18 10L26 22H10Z" fill="white" opacity="0.9"/>
            <circle cx="18" cy="25" r="3" fill="white"/>
          </svg>
          <span>Campus Connect</span>
        </div>
        <p>Academic Management Platform</p>
        <div className="demo-credentials">
          <h4>Demo Credentials</h4>
          <div className="cred-item"><span className="role-tag student">Student</span> student@campus.edu / student123</div>
          <div className="cred-item"><span className="role-tag faculty">Faculty</span> faculty@campus.edu / faculty123</div>
          <div className="cred-item"><span className="role-tag admin">Admin</span> admin@campus.edu / admin123</div>
        </div>
        <div className="tech-info">
          <p>Built with React · Express · MongoDB</p>
          <p>23 Screens · 3 User Roles</p>
        </div>
      </div>
    </div>
  );
}

function StatusBar() {
  return (
    <div id="status-bar">
      <span className="status-time">9:41</span>
      <div className="status-icons">
        <svg width="16" height="12" viewBox="0 0 16 12" fill="none">
          <rect x="0" y="3" width="3" height="9" rx="1" fill="currentColor"/>
          <rect x="4.5" y="2" width="3" height="10" rx="1" fill="currentColor"/>
          <rect x="9" y="0.5" width="3" height="11.5" rx="1" fill="currentColor"/>
          <rect x="13.5" y="0" width="2.5" height="12" rx="1" fill="currentColor" opacity="0.4"/>
        </svg>
        <svg width="25" height="12" viewBox="0 0 25 12" fill="none">
          <rect x="0.5" y="0.5" width="21" height="11" rx="3.5" stroke="currentColor" strokeOpacity="0.35"/>
          <rect x="2" y="2" width="16" height="8" rx="2" fill="currentColor"/>
          <path d="M23 4v4a2 2 0 0 0 0-4z" fill="currentColor" opacity="0.4"/>
        </svg>
      </div>
    </div>
  );
}
