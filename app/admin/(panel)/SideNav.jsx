'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Inbox, GraduationCap, CalendarDays, Users, Star, FileStack, Newspaper, Image as ImageIcon,
  PanelsTopLeft, Settings, CornerDownRight, RefreshCw, KeyRound, ClipboardList, Mail,
} from 'lucide-react';

export default function SideNav({ sections }) {
  const path = usePathname();
  const L = ({ href, icon: I, children, exact }) => {
    const on = exact ? path === href : path === href || path.startsWith(href + '/');
    return <Link href={href} className={on ? 'on' : ''}><I size={16} /> {children}</Link>;
  };
  return (
    <nav>
      <L href="/admin" icon={LayoutDashboard} exact>Dashboard</L>
      <L href="/admin/enquiries" icon={Inbox}>Enquiries</L>
      <L href="/admin/registrations" icon={ClipboardList}>Registrations</L>
      <small>Courses</small>
      <L href="/admin/r/courses" icon={GraduationCap}>Courses &amp; fees</L>
      <L href="/admin/r/batches" icon={CalendarDays}>Batches</L>
      <L href="/admin/r/trainers" icon={Users}>Trainers</L>
      <L href="/admin/r/reviews" icon={Star}>Reviews</L>
      <small>Content</small>
      <L href="/admin/r/pages" icon={FileStack}>Pages &amp; SEO</L>
      <L href="/admin/r/posts" icon={Newspaper}>Blog</L>
      <L href="/admin/media" icon={ImageIcon}>Media library</L>
      <small>Page sections</small>
      {sections.map((s) => <L key={s.key} href={`/admin/settings/${s.key}`} icon={PanelsTopLeft}>{s.title}</L>)}
      <small>Settings</small>
      <L href="/admin/settings/general" icon={Settings}>Site settings</L>
      <L href="/admin/email" icon={Mail}>Email (Resend)</L>
      <L href="/admin/r/redirects" icon={CornerDownRight}>Redirects</L>
      <L href="/admin/import" icon={RefreshCw}>Import old site</L>
      <L href="/admin/account" icon={KeyRound}>My account</L>
    </nav>
  );
}
