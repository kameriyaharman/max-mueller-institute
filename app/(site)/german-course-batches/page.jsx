import Link from 'next/link';
import { Info, CalendarCheck, ArrowRight, Sun, Moon, CalendarDays, Briefcase, Laptop, School, CircleCheck } from 'lucide-react';
import { PageHero, CTA, BatchRows, Eyebrow, JsonLd } from '@/components/ui';
import { BatchFilters } from '@/components/forms';
import { getGeneral, getSetting, getPage, getCourses, upcomingBatches } from '@/lib/data';
import { meta, breadcrumbSchema } from '@/lib/seo';

const PATH = '/german-course-batches';

// Level guide (client copy) — matched to the course list by its level code
const LEVELS = [
  { code: 'A1', name: 'German for Beginners', title: 'Start Your German Journey from Scratch', text: 'Learn the fundamentals of German, including pronunciation, vocabulary, basic grammar and everyday conversations.', level: 'Beginner', schedule: 'Weekday / Weekend', fit: ['Suitable for', 'Students with no prior German knowledge'] },
  { code: 'A2', name: 'Elementary German', title: 'Build Confidence in Everyday Communication', text: 'Strengthen your German foundation and learn to communicate in familiar everyday situations.', level: 'Elementary', schedule: 'Weekday / Weekend', fit: ['Prerequisite', 'A1 or equivalent knowledge'] },
  { code: 'B1', name: 'Intermediate German', title: 'Develop Independent German Communication Skills', text: 'Improve your speaking, listening, reading and writing skills while learning to express opinions and discuss everyday topics.', level: 'Intermediate', schedule: 'Weekday / Weekend', fit: ['Prerequisite', 'A2 or equivalent knowledge'] },
  { code: 'B2', name: 'Upper Intermediate German', title: 'Move Towards Advanced German Fluency', text: 'Develop stronger communication skills, understand complex texts and participate confidently in academic and professional discussions.', level: 'Upper Intermediate', schedule: 'Weekday / Weekend', fit: ['Prerequisite', 'B1 or equivalent knowledge'] },
  { code: 'C1', name: 'Advanced German', title: 'Master Complex German Communication', text: 'Improve your ability to understand demanding material and communicate effectively in academic and professional environments.', level: 'Advanced', schedule: 'Confirm with admissions', fit: ['Prerequisite', 'B2 or equivalent knowledge'] },
  { code: 'C2', name: 'Proficient German', title: 'Take Your German Skills to the Highest Level', text: 'Refine your language skills to understand complex material and communicate with accuracy, fluency and precision.', level: 'Proficient', schedule: 'Confirm with admissions', fit: ['Prerequisite', 'C1 or equivalent knowledge'] },
];
const SCHEDULES = [
  [CalendarDays, 'Weekday Batches', 'Ideal for students and learners who prefer regular classes during the week.'],
  [Briefcase, 'Weekend Batches', 'A convenient option for working professionals and students with busy weekday schedules.'],
  [Sun, 'Morning Batches', 'Start your day with focused German language learning.'],
  [Moon, 'Evening Batches', 'Learn German after college, work or your daily commitments.'],
];
const MODES = [
  { icon: Laptop, title: 'Online German Classes', text: 'Learn German from anywhere through interactive online sessions, guided practice and trainer support.', points: ['Convenient remote learning', 'Live interactive classes', 'Suitable for students across different locations', 'Flexible batch options, subject to availability'], cta: ['Explore Online Classes', '/online-german-classes'] },
  { icon: School, title: 'Offline German Classes in Delhi', text: 'Experience classroom-based German learning with direct trainer interaction and collaborative practice.', points: ['Face-to-face learning', 'Interactive classroom sessions', 'Direct trainer guidance', 'Opportunities for speaking practice'], cta: ['Explore Classroom Classes', '/offline-german-classes-delhi'] },
];
const DEF = {
  h1: 'Upcoming German Language Course Batches', h1_accent: 'in Delhi',
  intro: 'Start learning German with Max Mueller Institute. Explore upcoming German language batches from A1 to C2, with flexible online and classroom learning options.',
};

export async function generateMetadata() {
  const p = { ...DEF, ...((await getPage('german-course-batches')) || {}) };
  return meta({ title: p.meta_title, description: p.meta_desc, image: p.og_image, path: PATH });
}

export default async function Batches() {
  const [g, home, row, courses, batches] = await Promise.all([getGeneral(), getSetting('home'), getPage('german-course-batches'), getCourses(), upcomingBatches()]);
  const p = { ...DEF, ...(row || {}) };
  const crumbs = [{ name: 'Upcoming Batches', url: PATH }];
  const courseFor = (code) => courses.find((c) => String(c.code).toUpperCase().replace(/\s*LEVEL/, '').startsWith(code));
  return (
    <>
      <JsonLd data={[breadcrumbSchema(crumbs)]} />
      <PageHero crumbs={crumbs} h1={p.h1} accent={p.h1_accent} intro={p.intro}>
        <p className="lead-2">Whether you are a beginner or preparing for an advanced German proficiency examination, find a batch that matches your learning goals, preferred schedule and current language level.</p>
        <div className="btn-row mt">
          <a className="btn btn-red btn-lg" href="#batches"><CalendarDays size={18} /> Explore Available Batches</a>
          <Link className="btn btn-outline-light btn-lg" href="/free-demo"><CalendarCheck size={18} /> Book a Free Demo Class</Link>
        </div>
      </PageHero>

      <section className="section alt" id="batches">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <Eyebrow>Find your perfect German learning batch</Eyebrow>
            <h2>Upcoming <em className="accent red">batches</em></h2>
            <p className="muted">Filter by level, learning mode or schedule.</p>
          </div>
          <BatchFilters courses={courses.map((c) => ({ code: c.code }))}>
            <BatchRows batches={batches} showCourse />
          </BatchFilters>
          <p className="note mt-sm"><Info size={15} /> Actual timings and availability are subject to the current batch schedule — call or WhatsApp us to confirm before enrolling.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <Eyebrow>Explore upcoming German batches</Eyebrow>
            <h2>Choose your German <em className="accent red">language level</em></h2>
            <p className="muted">Choose your German language level and find a suitable learning schedule.</p>
          </div>
          <div className="grid3 level-cards">
            {LEVELS.map((l, i) => {
              const c = courseFor(l.code);
              return (
                <article className="lcard" key={l.code} data-reveal data-reveal-delay={(i % 3) + 1}>
                  <div className="lcard-top"><span className="lvl-badge">{l.code}</span><span className="lcard-name">{l.name}</span></div>
                  <h3>{l.title}</h3>
                  <p>{l.text}</p>
                  <dl className="lcard-facts">
                    <div><dt>Level</dt><dd>{l.level}</dd></div>
                    <div><dt>Duration</dt><dd>{c?.duration || 'As per batch schedule'}</dd></div>
                    <div><dt>Mode</dt><dd>Online / Classroom</dd></div>
                    <div><dt>Schedule</dt><dd>{l.schedule}</dd></div>
                    <div className="full"><dt>{l.fit[0]}</dt><dd>{l.fit[1]}</dd></div>
                  </dl>
                  <Link className="btn btn-ghost btn-block" href={c ? `/${c.slug}#batches` : '#batches'}>View {l.code} Batches <ArrowRight size={15} className="arrow" /></Link>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="section alt">
        <div className="wrap">
          <div className="sec-head" data-reveal>
            <Eyebrow>Schedules</Eyebrow>
            <h2>Choose your preferred <em className="accent red">learning schedule</em></h2>
            <p className="muted">We understand that every learner has a different routine. Explore available batches based on your availability.</p>
          </div>
          <div className="grid4">
            {SCHEDULES.map(([I, t, d], i) => <div className="scard" key={t} data-reveal data-reveal-delay={i + 1}><span className="ib"><I size={18} /></span><b>{t}</b><p>{d}</p></div>)}
          </div>
          <p className="muted small mt-sm">Actual timings and availability are subject to the current batch schedule.</p>
        </div>
      </section>

      <section className="section">
        <div className="wrap">
          <div className="sec-head" data-reveal><Eyebrow>Learning mode</Eyebrow><h2>Choose your <em className="accent red">learning mode</em></h2></div>
          <div className="grid2">
            {MODES.map((m, i) => (
              <div className="mode-card" key={m.title} data-reveal data-reveal-delay={i + 1}>
                <span className="ib"><m.icon size={20} /></span>
                <h3>{m.title}</h3>
                <p className="muted">{m.text}</p>
                <ul className="dots">{m.points.map((x) => <li key={x}><CircleCheck size={16} />{x}</li>)}</ul>
                <Link className="btn btn-ghost" href={m.cta[1]}>{m.cta[0]} <ArrowRight size={15} className="arrow" /></Link>
              </div>
            ))}
          </div>
        </div>
      </section>
      <CTA g={g} home={home} />
    </>
  );
}
