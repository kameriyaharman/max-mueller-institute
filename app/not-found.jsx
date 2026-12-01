import '@/app/globals.css';
import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="section">
      <div className="narrow ty">
        <h1>Page not found</h1>
        <p className="muted">The page you are looking for may have moved.</p>
        <div className="btn-row center mt"><Link className="btn btn-red" href="/">Go to homepage</Link><Link className="btn btn-ghost" href="/german-courses">German Courses</Link></div>
      </div>
    </section>
  );
}
