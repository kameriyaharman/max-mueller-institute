import Link from 'next/link';
import { Inbox, CalendarDays, GraduationCap, Newspaper, TrendingUp, Plus, PenLine, IndianRupee, Phone, Map } from 'lucide-react';
import EnqTable from '@/components/admin/EnqTable';
import * as db from '@/lib/db';

export default async function Dashboard() {
  const [stats, recent] = await Promise.all([
    db.one(`SELECT (SELECT count(*) FROM enquiries WHERE status='new')::int new_enq,
      (SELECT count(*) FROM enquiries WHERE created_at > now() - interval '7 days')::int week_enq,
      (SELECT count(*) FROM batches WHERE published AND start_date >= CURRENT_DATE)::int batches,
      (SELECT count(*) FROM courses WHERE published)::int courses,
      (SELECT count(*) FROM posts WHERE published)::int posts,
      (SELECT count(*) FROM posts WHERE NOT published)::int drafts`),
    db.all('SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 8'),
  ]);
  const S = ({ href, icon: I, n, label, hl }) => <Link href={href} className={`stat${hl ? ' hl' : ''}`}><I size={20} /><b>{n}</b><span>{label}</span></Link>;
  return (
    <>
      <h1>Dashboard</h1>
      <div className="stats">
        <S href="/admin/enquiries?status=new" icon={Inbox} n={stats.new_enq} label="New enquiries" hl />
        <S href="/admin/enquiries" icon={TrendingUp} n={stats.week_enq} label="Enquiries this week" />
        <S href="/admin/r/batches" icon={CalendarDays} n={stats.batches} label="Upcoming batches" />
        <S href="/admin/r/courses" icon={GraduationCap} n={stats.courses} label="Live courses" />
        <S href="/admin/r/posts" icon={Newspaper} n={stats.posts} label={`Blog posts${stats.drafts ? ` · ${stats.drafts} drafts` : ''}`} />
      </div>
      <div className="card">
        <div className="card-head"><h2>Latest enquiries</h2><Link className="btn" href="/admin/enquiries">View all</Link></div>
        <EnqTable rows={recent} />
      </div>
      <div className="card">
        <h2>Quick actions</h2>
        <div className="btns">
          <Link className="btn primary" href="/admin/r/batches/new"><Plus size={15} /> Add batch</Link>
          <Link className="btn" href="/admin/r/posts/new"><PenLine size={15} /> Write blog post</Link>
          <Link className="btn" href="/admin/r/courses"><IndianRupee size={15} /> Edit fees</Link>
          <Link className="btn" href="/admin/settings/general"><Phone size={15} /> Phone / address</Link>
          <a className="btn" href="/sitemap.xml" target="_blank" rel="noopener"><Map size={15} /> Sitemap</a>
        </div>
      </div>
    </>
  );
}
