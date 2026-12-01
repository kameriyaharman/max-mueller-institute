import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { requireAdmin } from '@/lib/auth';
import { logout } from '@/lib/admin-actions';
import { getGeneral } from '@/lib/data';
import { settingsForms } from '@/lib/admin-config';
import SideNav from './SideNav';

export default async function Panel({ children }) {
  const s = await requireAdmin();
  const g = await getGeneral();
  const sections = Object.entries(settingsForms).filter(([k]) => k !== 'general').map(([k, v]) => ({ key: k, title: v.title }));
  return (
    <>
    <input type="checkbox" id="side-toggle" hidden />
    <div className="shell">
      <aside className="side">
        <Link className="side-brand" href="/admin">{g.logo && <img src={g.logo} alt="" />}<span>MMI Admin</span></Link>
        <SideNav sections={sections} />
        <form action={logout}><button className="side-out"><LogOut size={16} /> Log out</button></form>
      </aside>
      <div className="main">
        <header className="bar">
          <label htmlFor="side-toggle" className="menu-btn">☰</label>
          <span className="who">{s.email}</span>
          <a href="/" target="_blank" rel="noopener" className="view-site">View website <ExternalLink size={14} /></a>
        </header>
        <div className="content">{children}</div>
      </div>
    </div>
    </>
  );
}
