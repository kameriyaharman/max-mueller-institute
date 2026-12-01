import Link from 'next/link';
import { SearchX, BookOpen, CalendarDays, Phone } from 'lucide-react';

export const metadata = { title: 'Page not found | Max Mueller Institute', robots: { index: false } };

export default function NotFound() {
  return (
    <section className="section">
      <div className="narrow ty">
        <span className="ib big"><SearchX size={32} /></span>
        <h1>Page not found</h1>
        <p className="muted">The page you are looking for may have moved. Try one of these:</p>
        <div className="btn-row center mt">
          <Link className="btn btn-red" href="/german-courses"><BookOpen size={17} /> German Courses</Link>
          <Link className="btn btn-ghost" href="/german-course-batches"><CalendarDays size={17} /> Upcoming Batches</Link>
          <Link className="btn btn-ghost" href="/contact"><Phone size={17} /> Contact</Link>
        </div>
      </div>
    </section>
  );
}
