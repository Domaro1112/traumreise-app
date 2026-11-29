'use client';

import { useState, useEffect } from 'react';
import AdminSidebar from '@/components/admin/AdminSidebar';
import AdminHeader  from '@/components/admin/AdminHeader';
import useAdminNotifications from '@/components/admin/useAdminNotifications';

export default function AdminShell({ children, userEmail }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const notifications = useAdminNotifications();

  // Close sidebar on route change (mobile)
  useEffect(() => {
    setSidebarOpen(false);
  }, []);

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: '#F1F5F9' }}>
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        badges={notifications.badges}
      />

      {/* Content area – margin-left handled by .admin-content CSS class */}
      <div
        className="admin-content"
        style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
        }}
      >
        <AdminHeader onMenuToggle={() => setSidebarOpen(v => !v)} userEmail={userEmail} notifications={notifications} />
        <main style={{
          flex: 1,
          padding: 'clamp(20px, 3vw, 36px)',
          overflowX: 'visible',
          minWidth: 0,
        }}>
          {children}
        </main>
      </div>
    </div>
  );
}
