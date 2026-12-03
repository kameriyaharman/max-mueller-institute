// First-boot content: taken from the existing maxmuellerinstitute.com site (seed/content.json)
// and arranged into the new structure from the redesign PDF. Runs only on an empty database.
import bcrypt from 'bcryptjs';
import * as db from './db.js';
import content from '../seed/content.json';

const O = 'https://www.maxmuellerinstitute.com';
const IMG = {
  logo: `${O}/themes/assets/images/logo.png`,
  og: `${O}/uploaded_files/slider/6d1b874799395cf2a7b36d9aeea0f45d.png`,
  hero1: `${O}/themes/default/frontend/images/landing-immigration/about-img-1.jpg`,
  hero2: `${O}/themes/default/frontend/images/landing-immigration/about-img-2.png`,
  hero3: `${O}/themes/default/frontend/images/landing-immigration/about-img-3.jpg`,
  certificate: `${O}/themes/default/images/certificate.jpeg`,
  modal: `${O}/themes/default/images/contact_modal.jpg`,
  consult1: `${O}/themes/default/images/consulting1.png`,
  consult2: `${O}/themes/default/images/consulting2.png`,
  level: (l) => `${O}/assets/images/${l}%20Level.png`,
};

const liText = (html) => [...(html || '').matchAll(/<li>([\s\S]*?)<\/li>/g)].map((m) => m[1].replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').trim());
const page = (p) => content.pages[p] || { sections: [] };

function sectionsToHtml(sections, skip = []) {
  return sections
    .filter((s) => !skip.includes(s.heading))
    .map((s) => (s.heading ? `<h2>${s.heading}</h2>` : '') + s.html)
    .join('\n');
}

function fixTypos(html) {
  return (html || '')
    .replace(/Onlne/g, 'Online')
    .replace(/Mision/g, 'Mission')
    .replace(/Lanhguage/g, 'Language');
}

const LEARN = {
  A1: [
    ['Grammar', 'Articles, verb conjugation, word order, basic cases.'],
    ['Vocabulary', 'Greetings, numbers, family, food, shopping, city.'],
    ['Speaking', 'Introductions, simple conversations, role-plays.'],
    ['Listening', 'Short dialogues and announcements.'],
    ['Reading', 'Signs, messages and short texts.'],
    ['Writing', 'Forms, short notes and messages.'],
  ],
  A2: [
    ['Grammar', 'Perfect tense, modal verbs, dative, connectors.'],
    ['Vocabulary', 'Work, health, travel, housing and daily routines.'],
    ['Speaking', 'Everyday situations, describing experiences.'],
    ['Listening', 'Conversations, announcements, short reports.'],
    ['Reading', 'Emails, ads, notices and simple articles.'],
    ['Writing', 'Personal letters, emails and short descriptions.'],
  ],
  B1: [
    ['Grammar', 'Subordinate clauses, passive, Konjunktiv II basics.'],
    ['Vocabulary', 'Education, work, media, society and environment.'],
    ['Speaking', 'Discussions, opinions, presentations.'],
    ['Listening', 'Radio, interviews and longer conversations.'],
    ['Reading', 'Articles, reports and opinion texts.'],
    ['Writing', 'Formal and informal letters, opinion texts.'],
  ],
  B2: [
    ['Grammar', 'Complex sentences, nominalisation, advanced passive.'],
    ['Vocabulary', 'Professional, academic and abstract topics.'],
    ['Speaking', 'Debates, negotiation and structured presentations.'],
    ['Listening', 'Lectures, news and natural-speed speech.'],
    ['Reading', 'Complex texts, reports and academic material.'],
    ['Writing', 'Essays, reports and formal correspondence.'],
  ],
  C1: [
    ['Grammar', 'Precise structures, style and register.'],
    ['Vocabulary', 'Idioms, academic and specialised language.'],
    ['Speaking', 'Fluent, spontaneous and nuanced expression.'],
    ['Listening', 'Lectures, debates and implicit meaning.'],
    ['Reading', 'Long, demanding and literary texts.'],
    ['Writing', 'Well-structured academic and professional texts.'],
  ],
  C2: [
    ['Grammar', 'Full command of complex structures.'],
    ['Vocabulary', 'Literary, cultural and sociopolitical topics.'],
    ['Speaking', 'Effortless, precise expression in any context.'],
    ['Listening', 'Any spoken German, including fast native speech.'],
    ['Reading', 'Virtually all written German.'],
    ['Writing', 'Sophisticated texts with fine shades of meaning.'],
  ],
};

const AUDIENCE = {
  A1: ['Complete beginners', 'Students planning studies in Germany', 'Professionals starting German', 'Anyone learning for interest'],
  A2: ['Learners who have completed A1', 'Students preparing for Germany', 'Ausbildung and nursing aspirants', 'Working professionals'],
  B1: ['Learners who have completed A2', 'Ausbildung and job aspirants', 'Students needing B1 for admission', 'Professionals working with German'],
  B2: ['Learners who have completed B1', 'University applicants', 'Professionals in German-speaking workplaces', 'Nursing and healthcare professionals'],
  C1: ['Learners who have completed B2', 'Students for German-taught degrees', 'Professionals needing advanced German', 'Translators and language enthusiasts'],
  C2: ['Learners who have completed C1', 'Academics and researchers', 'Language professionals', 'Anyone aiming for near-native mastery'],
};

const COURSES = [
  { code: 'A1', slug: 'german-a1-course', tag: 'Beginner', short: 'Beginner German for students starting from scratch.', dur: '~2 months', fee: 16999, old: '/a1-level-german-language-course', img: 'A1', meta: ['German A1 Course in Delhi | Beginner German Classes', 'Join the German A1 course at Max Mueller Institute, Hauz Khas, Delhi — beginner German online & offline, small batches, experienced trainers and a free demo class.'] },
  { code: 'A2', slug: 'german-a2-course', tag: 'Elementary', short: 'Build stronger vocabulary, grammar and everyday communication skills.', dur: '~2 months', fee: 17999, old: '/a2-level-german-language-course', img: 'A2', meta: ['German A2 Course in Delhi | Elementary German Classes', 'German A2 course in Delhi and online — improve speaking, grammar and everyday communication with structured classes and a free demo at Max Mueller Institute.'] },
  { code: 'B1', slug: 'german-b1-course', tag: 'Intermediate', short: 'Develop independent German communication for everyday, academic and professional situations.', dur: '~2.5 months', fee: 18999, old: '/b1-level-german-language-course', img: 'B1', meta: ['German B1 Course in Delhi | Intermediate German Classes', 'German B1 course in Delhi and online — independent communication for study, Ausbildung and work. Small batches, mock tests and a free demo class.'] },
  { code: 'B2.1', slug: 'german-b2-1-course', tag: 'Upper-Intermediate I', short: 'Develop upper-intermediate German communication and comprehension skills.', dur: '~1.5 months', fee: 15000, old: '/b2-level-german-language-course', img: 'B2', meta: ['German B2.1 Course in Delhi | Upper-Intermediate German', 'German B2.1 course at Max Mueller Institute — upper-intermediate comprehension and communication, online and offline in Hauz Khas, Delhi.'] },
  { code: 'B2.2', slug: 'german-b2-2-course', tag: 'Upper-Intermediate II', short: 'Strengthen advanced B2-level communication and written skills.', dur: '~1.5 months', fee: 15000, img: 'B2', meta: ['German B2.2 Course in Delhi | Complete Your B2 Level', 'German B2.2 course — complete the B2 level with stronger written and spoken German. Online and offline batches at Max Mueller Institute, Delhi.'] },
  { code: 'C1', slug: 'german-c1-course', tag: 'Advanced', short: 'Develop advanced German skills for academic and professional communication.', dur: '~3 months', fee: 30000, old: '/c1-level-german-language-course', img: 'C1', meta: ['German C1 Course in Delhi | Advanced German Classes', 'German C1 course in Delhi and online — advanced German for academic and professional communication with expert trainers at Max Mueller Institute.'] },
  { code: 'C2', slug: 'german-c2-course', tag: 'Mastery', short: 'Work towards highly advanced German comprehension and communication.', dur: '~3 months', fee: null, feeText: 'On request', img: 'C2', meta: ['German C2 Course in Delhi | German Mastery Level', 'German C2 course at Max Mueller Institute — work towards near-native German on literary, cultural and professional topics. Online and offline.'] },
];

function courseBody(c) {
  if (c.old) {
    const p = page(c.old);
    return fixTypos(sectionsToHtml(p.sections.filter((s) => s.heading), ['Course Objectives']));
  }
  if (c.code === 'B2.2') {
    return `<h2>About the Course</h2><p>German B2.2 is the second half of the B2 (Upper-Intermediate) level. It builds directly on B2.1 and completes the B2 syllabus, with a stronger focus on written expression, structured argumentation and confident spoken German for academic and professional situations.</p><p>The course follows the CEFR framework and develops all four skills — listening, speaking, reading and writing — with regular practice, mock tests and trainer feedback, so that learners finish the level ready for B2 examinations and real-world use.</p><h2>Course Structure</h2><ul><li>Advanced grammar consolidation and stylistic precision</li><li>Essays, reports, formal letters and complaints</li><li>Discussions, debates and presentations on professional topics</li><li>Listening to lectures, interviews and news at natural speed</li><li>Exam-style practice for all four modules</li></ul>`;
  }
  return `<h2>About the Course</h2><p>The C2 level is the highest level of the CEFR. At this stage learners become fluent by working on literary, cultural, scientific and sociopolitical topics and express themselves fluently and almost effortlessly.</p><p>Classes focus on precision, style and register, with extensive reading, writing and discussion, and exam-oriented practice for learners who need certified mastery of German.</p>`;
}

function courseObjectives(c) {
  if (!c.old) return c.code === 'C2'
    ? ['Understand virtually everything heard or read', 'Summarise information from different sources coherently', 'Express yourself spontaneously and very precisely', 'Distinguish finer shades of meaning in complex situations']
    : ['Complete the B2 level syllabus', 'Write clear, detailed texts on a wide range of subjects', 'Take part fluently in professional discussions', 'Prepare for B2 examinations'];
  const sec = page(c.old).sections.find((s) => s.heading === 'Course Objectives');
  return sec ? liText(sec.html) : [];
}

const REVIEWS = [
  { name: 'Vikrant Singh', meta: 'Engineer · German course', course: null, quote: 'Her teaching style is clear, practical, and easy to follow, which makes learning both effective and enjoyable.', full: 'Hi all, Myself Vikrant working as a professional engineer working in a MNC wants to share my feedback for Deepika Chhoker. She has been extremely supportive in helping me learn and understand the German language, especially for day-to-day activities. Her teaching style is clear, practical, and easy to follow, which makes learning both effective and enjoyable. She focuses on real-life conversations and ensures that concepts are well understood rather than just memorized. Her patience, dedication, and ability to simplify complex topics have made a big difference in my learning journey.' },
  { name: 'Varshitha Reddy', meta: 'A2 course', course: 'A2', quote: 'I have just now completed my A2 course in Max Mueller Institute under the guidance of Priyanshi mam. She helped me a lot.', full: 'I have just now completed my A2 course in Max Mueller Institute under the guidance of Priyanshi mam. She helped me a lot, down to translating every single word I asked her. She helped me revise grammar topics even though they were taught during A1.' },
  { name: 'Prerna Singh', meta: 'A1–B2 courses', course: null, quote: 'My doubts were always patiently addressed and clearly explained.', full: 'I had the privilege of learning German at Max Mueller Institute with some truly excellent educators. I completed my A1–A2 levels with Vineeta Ma’am and B1–B2 with Samiya Ma’am. Both are highly proficient in German and exceptional teachers. My doubts were always patiently addressed and clearly explained. The exam preparation with Samiya Ma’am was especially well-structured.' },
  { name: 'Swapnil Mhetre', meta: 'A1 course', course: 'A1', quote: 'The interactive sessions and doubt-clearing classes built my confidence in speaking and listening immensely.', full: 'I recently completed the German A1 Course. The instructor (Deepika Chhoker Ma’am) was incredibly engaging, patient, and structured the lessons perfectly for absolute beginners. Grammar, vocabulary, and daily conversational phrases were taught with practical, real-life examples rather than just textbook memorization. The interactive sessions and doubt-clearing classes built my confidence in speaking and listening immensely.' },
  { name: 'Neha Dahiya', meta: 'A2 course', course: 'A2', quote: 'The lessons were well-structured, easy to understand, and helpful for improving my German skills.', full: 'I am very happy with the A2 German course. The lessons were well-structured, easy to understand, and helpful for improving my German skills. A special thanks to Priyanshi Ma’am for her excellent teaching, patience, and constant support.' },
  { name: 'Ashmit', meta: 'B2 course', course: 'B2.1', quote: 'My experience until now has been wonderful and smooth.', full: 'My name is Ashmit. I am currently pursuing B2 from Max Mueller Institute and had enrolled last year. My experience until now has been wonderful and smooth. I am extremely blessed and fortunate to have a trainer like Samiya Ma’am. She honestly makes you fall in love with the language. Ma’am provides interactive sessions including regular tests and revision with focus on an all round command of the language.' },
];

const CUSTOM_PAGES = [
  ['/testas', 'TestAS Preparation', 'programs', ['TestAS Preparation in India | Max Mueller Institute', 'Prepare for TestAS at Max Mueller Institute. Concept-based classes, mock tests, exam strategy and expert guidance — online and in Hauz Khas, Delhi.']],
  ['/online-german-classes-for-kids', 'German for Kids', 'programs', null],
  ['/german-for-nursing-professionals', 'German for Nursing Professionals', 'programs', ['German for Nursing Professionals | Max Mueller Institute', 'German language training for nurses and healthcare professionals planning to work in Germany — A1 to B2, online and offline in Delhi.']],
  ['/ausbildung-courses-in-germany', 'Ausbildung in Germany', 'programs', null],
  ['/consulting', 'Study in Germany Consulting', 'programs', null],
  ['/german-language-classes-institute-pune', 'German Classes in Pune', 'cities', ['German Language Course in Pune | Online A1 to C2', 'Online German classes for learners in Pune — A1 to C2 with live trainers, small batches and a free demo class from Max Mueller Institute.']],
  ['/german-language-courses-classes-mumbai', 'German Classes in Mumbai', 'cities', ['Online German Classes in Mumbai | Learn German A1 to C2', 'Online German classes for learners in Mumbai — A1 to C2 with live trainers, small batches and a free demo class from Max Mueller Institute.']],
  ['/online-german-classes--kota', 'German Classes in Kota', 'cities', ['Online German Classes in Kota | Learn German A1 to C2', 'Online German classes for learners in Kota — A1 to C2 with live trainers, small batches and a free demo class from Max Mueller Institute.']],
  ['/online-german-classes-in-jaipur', 'German Classes in Jaipur', 'cities', ['Online German Classes in Jaipur | Learn German A1 to C2', 'Online German classes for learners in Jaipur — A1 to C2 with live trainers, small batches and a free demo class from Max Mueller Institute.']],
  ['/privacy-policy', 'Privacy Policy', 'legal', ['Privacy Policy | Max Mueller Institute', 'How Max Mueller Institute collects, uses and protects the personal information you share with us.']],
  ['/terms-of-use', 'Terms of Use', 'legal', ['Terms of Use | Max Mueller Institute', 'Terms governing the use of the Max Mueller Institute website and services.']],
];

const CONSULTING_HTML = `<p>Max Mueller Institute guides students who want to study in Germany — from choosing the right university to settling in after arrival. Many public universities in Germany charge no tuition fees, and our counsellors help you find programmes that match your profile, budget and goals.</p>
<h2>Our Services</h2>
<h3>University Selection</h3><p>Shortlisting universities can be a tedious task. We factor in location, ranking, tuition fees, living costs, subjects and job opportunities to help you choose the right universities for your profile.</p>
<h3>Offer Letter</h3><p>Free counselling on each university's requirements and help completing your documentation, so your applications are complete and on time.</p>
<h3>Visa Processing</h3><p>Guidance on student visa requirements and the application process for a smoother experience.</p>
<h3>Post-Visa Landing</h3><p>Help with practical steps after arrival — from finding accommodation to bank account activation.</p>
<h2>Smooth Visa Processing</h2><ul><li>Applying for a visa can be stressful, with an endless train of paperwork and documentation.</li><li>Max Mueller Institute has the knowledge, experience and processes to help you navigate visa procedures and file your application with greater confidence.</li></ul>
<h2>University Application Deadlines</h2><p>Students planning to study in Germany usually begin in one of two intakes:</p><ul><li><strong>Winter semester:</strong> applications typically run from the end of May to 15 July.</li><li><strong>Summer semester:</strong> applications typically run from the start of December to 15 January.</li></ul><p>Deadlines vary between universities and degree programmes, so always confirm with the university you are applying to.</p>
<p><em>Note: admission and visa decisions are made by universities and authorities. We provide guidance and language training; outcomes are not guaranteed.</em></p>`;

async function seed() {
  const has = await db.one('SELECT count(*)::int n FROM courses');
  if (has.n > 0) return false;
  console.log('[seed] Empty database — loading initial content');

  // ---------- settings ----------
  await db.setSetting('general', {
    site_name: 'Max Mueller Institute',
    tagline: 'German Language Classes · Delhi',
    footer_tagline: 'Hauz Khas · New Delhi',
    footer_about: 'Structured German language courses from A1 to C2 — online and offline, with experienced trainers and flexible batches.',
    logo: IMG.logo,
    phone1: '+91 98739 24123', phone2: '+91 98999 84123',
    email: 'info@maxmuellerinstitute.com',
    address: 'G-4, First Floor, Hauz Khas, New Delhi 110016',
    address_short: 'Hauz Khas, New Delhi',
    hours: '',
    whatsapp: '919873924123',
    whatsapp_message: 'Hi, I am interested in German language classes. Please share the upcoming batches and course details.',
    map_embed: content.site.mapEmbed,
    facebook: 'https://www.facebook.com/maxmuellerinstitute',
    instagram: 'https://www.instagram.com/maxmuellerinstitute',
    youtube: 'https://www.youtube.com/@maxmuellerinstitute125',
    linkedin: 'https://www.linkedin.com/company/maxmuellerinstitute/',
    telegram: 'https://www.t.me/maxmuellerinstitute',
    twitter: 'https://www.twitter.com/maxmuellerindia',
    payment_link: 'https://razorpay.me/@maxmuellerinstitute',
    gtm_id: 'GTM-NM947R3',
    ga_id: '',
    google_verification: 'mbT8wX-ZPG6mlVRonaGhViNqaM6OJm4N29e4Fh4iHfM',
    default_og_image: IMG.og,
    notify_email: 'info@maxmuellerinstitute.com',
  });
  await db.setSetting('home', {
    hero_badge: 'Hauz Khas, New Delhi · Online across India',
    hero_title: 'German Language Classes in Delhi',
    hero_accent: 'A1 to C2',
    hero_sub: 'Structured German courses from beginner to advanced — online and offline, with experienced trainers, small batches and a free demo before you enroll.',
    hero_image: IMG.hero1, hero_image2: IMG.hero2,
    hero_card_title: 'Free demo class', hero_card_sub: 'Experience a class before enrolling',
    features: [
      { icon: 'layers', title: 'A1–C2', desc: 'Complete German learning path' },
      { icon: 'monitor', title: 'Online + Offline', desc: 'Flexible learning options' },
      { icon: 'users', title: 'Experienced trainers', desc: 'Structured learning' },
      { icon: 'user-check', title: 'Small batches', desc: 'Personal attention' },
      { icon: 'calendar', title: 'Free demo', desc: 'Experience before enrolling' },
    ],
    courses_title: 'German Language Courses', courses_accent: 'A1 to C2',
    courses_sub: 'Every level has its own course page with syllabus, duration, fee, batches and FAQs.',
    who_title: 'German for', who_accent: 'your goal',
    who_sub: 'Whether you are a student, a working professional or learning for personal interest, our courses build practical German step by step.',
    audiences: [
      { icon: 'graduation', title: 'Students', desc: 'Language preparation for studying in Germany.' },
      { icon: 'briefcase', title: 'Professionals', desc: 'German for work and career goals.' },
      { icon: 'wrench', title: 'Ausbildung aspirants', desc: 'Language training for vocational pathways.' },
      { icon: 'school', title: 'School learners', desc: 'Early German classes for school students.' },
    ],
    who_images: [IMG.hero3, IMG.og, IMG.hero2],
    why_title: 'Why choose', why_accent: 'Max Mueller Institute?',
    why_points: ['A1 to C2 courses', 'Online & offline learning', 'Experienced trainers', 'Small batches', 'Speaking practice', 'Structured curriculum', 'Regular practice', 'Student support', 'Flexible batches', 'Learning resources'],
    why_image: IMG.hero1,
    why_badge: 'Course Completion Certificate on successful completion',
    levels_title: 'Levels of German Language',
    levels_html: '<p>In all, there are 6 levels that one needs to complete in order to master the German language. These levels are classified as A1 for beginners, A2 for elementary, B1 for intermediate, B2 for upper intermediate, C1 as advanced, and C2 as mastery.</p>',
    study_title: 'Study in Germany – Expert Guidance',
    study_html: '<p>Max Mueller Institute provides guidance for students aspiring to study in Germany. Explore opportunities at public and private universities, many of which offer tuition-free education.</p><ul><li><strong>Studienkolleg admissions</strong> — help choosing state and private Studienkollegs for M, T, W, G, S, GD and SW courses.</li><li><strong>Bachelor’s programmes</strong> — taught in German and English; course selection and application requirements.</li><li><strong>Master’s programmes</strong> — including those accepting three- or four-year Bachelor’s degrees.</li><li><strong>Research &amp; Ph.D.</strong> — individual and structured Ph.D. programmes, many with stipends.</li></ul>',
    cta_eyebrow: 'Try before you enroll', cta_title: 'Book your free German', cta_accent: 'demo class.',
    cta_sub: 'Meet the trainer, experience the class and find the right level and batch.',
  });
  await db.setSetting('online', {
    eyebrow: 'How online classes work', title: 'Live classes,', accent: 'real interaction',
    image: IMG.modal,
    features: ['Live online classes', 'Trainer interaction', 'Speaking practice', 'Grammar', 'Vocabulary', 'Listening', 'Reading', 'Writing', 'Flexible batches', 'Online learning support'],
    compare: [
      { label: 'Format', online: 'Live video classes', offline: 'Classroom at Hauz Khas' },
      { label: 'Trainer interaction', online: 'Live, in class', offline: 'Face-to-face' },
      { label: 'Speaking practice', online: 'Breakout & group practice', offline: 'Classroom activities' },
      { label: 'Batch timings', online: 'Morning, evening, weekend', offline: 'Morning, evening, weekend' },
      { label: 'Course fee', online: 'Same as offline', offline: 'Same as online' },
    ],
  });
  await db.setSetting('hauzkhas', {
    how_to_reach: '',
    photos: [IMG.hero1, IMG.hero3, IMG.hero2, IMG.og],
    features: ['Classroom environment', 'Direct trainer interaction', 'Speaking practice', 'Small batches', 'Classroom activities', 'Upcoming batches'],
  });
  await db.setSetting('exam', {
    skills: [
      { icon: 'book', title: 'Reading', desc: 'Timed reading practice with exam-style questions.' },
      { icon: 'headphones', title: 'Listening', desc: 'Audio practice at real exam speed.' },
      { icon: 'pen', title: 'Writing', desc: 'Letters, emails and essays with corrections.' },
      { icon: 'mic', title: 'Speaking', desc: 'Presentations and conversation practice.' },
      { icon: 'type', title: 'Grammar', desc: 'Targeted revision for each level.' },
      { icon: 'file', title: 'Vocabulary', desc: 'Topic-wise word lists and practice.' },
      { icon: 'clipboard', title: 'Mock practice', desc: 'Full-length mock tests under exam timing.' },
      { icon: 'target', title: 'Exam strategy', desc: 'Time management and answer techniques.' },
    ],
    note: 'The institute prepares students for German language exams and is not an examination authority.',
    goals_title: 'Language training for', goals_accent: 'Germany-related goals',
    goals_sub: 'Our services are German language training. We do not provide guaranteed visa, admission or job outcomes.',
    goals: [
      { icon: 'graduation', title: 'Study in Germany', desc: 'Reach the German level universities and colleges ask for.' },
      { icon: 'wrench', title: 'Ausbildung', desc: 'German preparation for vocational training pathways.' },
      { icon: 'briefcase', title: 'German for professionals', desc: 'Workplace communication, emails and meetings.' },
      { icon: 'school', title: 'German for students', desc: 'School and college learners, step by step.' },
    ],
  });
  await db.setSetting('about', {
    image: IMG.logo,
    who_html: '<p class="lead">Max Mueller Institute is a German language learning institute in New Delhi offering structured German language courses from A1 to C2.</p><p>We empower students and professionals to master the German language and open doors to academic, professional, and cultural opportunities worldwide. Whether your goal is everyday fluency, exam success, or studying and working in Germany, our expert guidance, personalized support, and structured learning pathways ensure a smooth and rewarding journey.</p>',
    mission: 'To provide high-quality German language education that helps learners achieve proficiency with confidence. Through expert instructors, interactive lessons, skill-focused practice, and personalized guidance, we equip every student with the tools needed to excel academically, professionally, and socially.',
    vision: 'To make world-class German language learning accessible to all and become the leading institute in India for German education — a community of confident, skilled, and globally-ready learners.',
    google_reviews_url: 'https://www.google.com/search?q=Max+Mueller+Institute+Hauz+Khas+reviews',
    video_url: 'https://www.youtube.com/@maxmuellerinstitute125',
  });

  // ---------- trainers ----------
  const trainerIds = {};
  const trainers = ['Priyanshi Malkani', 'Deepika Chhoker', 'Samiya', 'Vineeta'];
  for (const [i, name] of trainers.entries()) {
    const r = await db.one('INSERT INTO trainers(name, sort) VALUES($1,$2) RETURNING id', [name, i]);
    trainerIds[name] = r.id;
  }
  const trainerFor = { A1: 'Priyanshi Malkani', A2: 'Priyanshi Malkani', B1: 'Samiya', 'B2.1': 'Samiya', 'B2.2': 'Samiya', C1: 'Samiya', C2: 'Samiya' };

  // ---------- courses ----------
  const courseIds = {};
  for (const [i, c] of COURSES.entries()) {
    const lvl = c.code.startsWith('B2') ? 'B2' : c.code;
    const learn = LEARN[lvl].map(([title, desc]) => ({ title, desc }));
    const faqs = [
      { q: 'Do I need any prior knowledge of German?', a: c.code === 'A1' ? 'No. A1 starts from the very basics.' : `You should have completed the previous level or have equivalent knowledge. Not sure? Book a free demo and the trainer will suggest the right level.` },
      { q: `Can I take ${c.code} online?`, a: 'Yes — live online classes with the same structure and fee as offline batches.' },
      { q: `What comes after ${c.code}?`, a: i < COURSES.length - 1 ? `After ${c.code} you can continue with German ${COURSES[i + 1].code}.` : 'C2 is the highest CEFR level. Our team can guide you on German language exams and next steps.' },
      { q: 'Is there a free demo class?', a: 'Yes. Book a free demo to meet the trainer, experience a class and confirm the right level and batch.' },
      { q: 'Will I receive a certificate after completing the German language course?', a: 'Yes. Students who successfully complete their German language course and fulfil the institute’s attendance and assessment requirements will receive a Course Completion Certificate issued by Max Mueller Institute.' },
    ];
    const oldP = c.old ? page(c.old) : null;
    const r = await db.one(`INSERT INTO courses(slug, code, name, tag, short_desc, duration, mode, fee, fee_text, next_batch_text, image,
      hero_intro, objectives, audience, learn, study_material, trainer_id, faqs, body_html, sort, meta_title, meta_desc)
      VALUES($1,$2,$3,$4,$5,$6,'Online · Offline',$7,$8,NULL,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20) RETURNING id`, [
      c.slug, c.code, `German ${c.code}`, c.tag, c.short, c.dur, c.fee, c.feeText || null, IMG.level(c.img),
      c.code === 'A1' ? 'Start learning German from scratch with structured classes, speaking practice and trainer support — online or at our Hauz Khas centre.'
        : `${c.short} Structured classes with speaking practice and trainer support — online or at our Hauz Khas centre.`,
      JSON.stringify(courseObjectives(c)), JSON.stringify(AUDIENCE[lvl]), JSON.stringify(learn),
      'Course book, worksheets and practice exercises.', trainerIds[trainerFor[c.code]], JSON.stringify(faqs),
      courseBody(c), i, c.meta[0], c.meta[1],
    ]);
    courseIds[c.code] = r.id;
    void oldP;
  }
  for (let i = 0; i < COURSES.length - 1; i++) {
    await db.q('UPDATE courses SET next_course_id=$1 WHERE id=$2', [courseIds[COURSES[i + 1].code], courseIds[COURSES[i].code]]);
  }

  // ---------- batches (sample upcoming — edit in admin) ----------
  const B = [
    ['A1', '2026-10-19', 'Mon – Fri', '8:00 – 9:30 AM', 'Offline', 'open'],
    ['A1', '2026-10-20', 'Mon – Fri', '7:00 – 8:30 PM', 'Online', 'few'],
    ['A1', '2026-10-24', 'Sat – Sun', '10:00 AM – 1:00 PM', 'Offline', 'open'],
    ['A2', '2026-10-26', 'Mon – Fri', '6:00 – 7:30 PM', 'Online', 'open'],
    ['B1', '2026-11-02', 'Sat – Sun', '10 AM – 1 PM', 'Offline', 'full'],
    ['B2.1', '2026-11-09', 'Mon – Fri', '7:30 – 9:00 AM', 'Online', 'open'],
    ['C1', '2026-11-16', 'Sat – Sun', '2 – 5 PM', 'Offline', 'few'],
    ['B2.2', '2026-12-07', 'Mon – Fri', '7:30 – 9:00 AM', 'Online', 'open'],
  ];
  for (const [i, b] of B.entries()) {
    await db.q('INSERT INTO batches(course_id,start_date,days,timing,mode,availability,sort) VALUES($1,$2,$3,$4,$5,$6,$7)',
      [courseIds[b[0]], b[1], b[2], b[3], b[4], b[5], i]);
  }

  // ---------- reviews ----------
  for (const [i, r] of REVIEWS.entries()) {
    await db.q('INSERT INTO reviews(name,meta,quote,full_text,course_id,sort) VALUES($1,$2,$3,$4,$5,$6)',
      [r.name, r.meta, r.quote, r.full, r.course ? courseIds[r.course] : null, i]);
  }

  // ---------- core pages (SEO + headings editable in admin) ----------
  const CORE = [
    ['home', 'Home', 'German Language Classes in Delhi', 'A1 to C2', null, 'German Classes in Delhi | A1 to C2 German Courses', 'Learn German at Max Mueller Institute, Hauz Khas, Delhi — A1 to C2 German courses online & offline with experienced trainers, small batches and a free demo class.'],
    ['german-courses', 'German Courses', 'German Language Courses', 'A1 to C2', 'Seven structured levels, each with its own course page. Online and offline at our Hauz Khas centre.', 'German Courses in Delhi | A1 to C2 Course Fees', 'Compare German courses A1, A2, B1, B2.1, B2.2, C1 and C2 at Max Mueller Institute — duration, fees and upcoming batches, online and offline in Delhi.'],
    ['german-course-batches', 'Upcoming Batches', 'Upcoming German Language', 'Batches', 'Updated by the admissions team — old batches are archived automatically.', 'Upcoming German Language Batches in Delhi & Online', 'See upcoming German language batches at Max Mueller Institute — start dates, timings, mode, fees and seat availability for A1 to C1, online and in Hauz Khas.'],
    ['online-german-classes', 'Online Classes', 'Online German Classes', 'A1 to C2', 'Live, interactive German classes with a trainer — from anywhere in India.', 'Online German Classes | A1 to C2 Live Classes', 'Live online German classes from A1 to C2 with experienced trainers, speaking practice and flexible batches — learn from anywhere in India.'],
    ['german-classes-hauz-khas', 'Hauz Khas Centre', 'German Language Classes in', 'Hauz Khas, Delhi', 'Learn German in a classroom with direct trainer interaction, speaking practice and small batches.', 'German Classes in Hauz Khas, Delhi | German Language Institute', 'Offline German classes at our Hauz Khas, New Delhi centre — A1 to C1 batches with direct trainer interaction, speaking practice and small batches.'],
    ['german-exam-preparation', 'Exam Preparation', 'German Language', 'Exam Preparation', 'Exam-focused practice for all four skills, with mock tests and trainer feedback.', 'German Language Exam Preparation in Delhi', 'German exam preparation for all four skills — reading, listening, writing and speaking — with mock tests and trainer feedback at Max Mueller Institute.'],
    ['about-us', 'About Us', 'About', 'Max Mueller Institute', 'A German language learning institute in New Delhi offering structured courses from A1 to C2.', 'About Max Mueller Institute | German Language Classes in Delhi', 'Max Mueller Institute is a German language institute in Hauz Khas, New Delhi offering structured A1 to C2 courses online and offline with experienced trainers.'],
    ['contact', 'Contact', 'Contact', 'Max Mueller Institute', 'Call, WhatsApp, visit the centre, or book a free demo class.', 'Contact Max Mueller Institute | Book Free German Demo', 'Contact Max Mueller Institute, Hauz Khas, New Delhi — call, WhatsApp or book a free German demo class. +91 98739 24123.'],
    ['blog', 'Blog', 'Learn more about', 'German', 'Guides, tips and updates on learning German and studying in Germany.', 'German Language Blog | Max Mueller Institute', 'Articles on German language levels, courses, exams, Ausbildung and studying in Germany from Max Mueller Institute.'],
  ];
  for (const [i, p] of CORE.entries()) {
    await db.q(`INSERT INTO pages(slug, core, title, h1, h1_accent, intro, meta_title, meta_desc, sort)
      VALUES($1,true,$2,$3,$4,$5,$6,$7,$8)`, [p[0], p[1], p[2], p[3], p[4], p[5], p[6], i]);
  }

  // ---------- content pages from old site (same URLs kept) ----------
  for (const [i, [path, title, group, meta]] of CUSTOM_PAGES.entries()) {
    const p = page(path);
    const slug = path.replace(/^\//, '');
    let body = path === '/consulting' ? CONSULTING_HTML : fixTypos(sectionsToHtml(p.sections));
    if (path === '/terms-of-use') body = body.replace(/\[Insert Contact Information\]/g, 'info@maxmuellerinstitute.com, +91 98739 24123, G-4, First Floor, Hauz Khas, New Delhi 110016');
    const h1 = fixTypos(p.h1 || title);
    await db.q(`INSERT INTO pages(slug, core, title, h1, intro, body_html, image, meta_title, meta_desc, menu_group, sort)
      VALUES($1,false,$2,$3,$4,$5,$6,$7,$8,$9,$10)`, [
      slug, title, h1, null, body,
      path === '/consulting' ? IMG.consult1 : null,
      meta ? meta[0] : fixTypos(p.title || title), meta ? meta[1] : (p.metaDescription || ''), group, i,
    ]);
  }

  // ---------- blog ----------
  const n = content.blog.length;
  for (const [i, b] of content.blog.entries()) {
    const full = !!b.html;
    const date = b.date ? new Date(b.date) : new Date(Date.now() - i * 10 * 86400000);
    await db.q(`INSERT INTO posts(slug,title,category,excerpt,image,body_html,published,published_at,meta_title,meta_desc,old_url)
      VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (slug) DO NOTHING`, [
      b.slug, b.title, b.category, b.excerpt ? String(b.excerpt).slice(0, 300) : null,
      b.image || b.thumbnail, b.html || null, full, date,
      b.metaTitle || b.title, b.metaDescription || null, b.oldUrl,
    ]);
    void n;
  }

  // ---------- redirects from the old site's URLs ----------
  const R = [
    ['/german-language-courses-a1-c1', '/german-courses'],
    ['/a1-level-german-language-course', '/german-a1-course'],
    ['/a2-level-german-language-course', '/german-a2-course'],
    ['/b1-level-german-language-course', '/german-b1-course'],
    ['/b2-level-german-language-course', '/german-b2-1-course'],
    ['/c1-level-german-language-course', '/german-c1-course'],
    ['/c2-level-german-language-course', '/german-c2-course'],
    ['/fee-structure', '/german-courses'],
    ['/contact_us', '/contact'],
    ['/contact-us', '/contact'],
    ['/enroll-now', '/contact'],
    ['/registration', '/contact'],
    ['/free-demo', '/contact'],
    ['/upcoming-batches', '/german-course-batches'],
    ['/batches', '/german-course-batches'],
    ['/about', '/about-us'],
  ];
  for (const [f, t] of R) await db.q('INSERT INTO redirects(from_path,to_path) VALUES($1,$2) ON CONFLICT DO NOTHING', [f, t]);

  return true;
}

async function ensureAdmin() {
  const email = (process.env.ADMIN_EMAIL || 'admin@maxmuellerinstitute.com').toLowerCase();
  const pass = process.env.ADMIN_PASSWORD;
  // One-time password reset: set ADMIN_RESET_PASSWORD (+ ADMIN_EMAIL) in the host's variables, redeploy,
  // log in, then delete ADMIN_RESET_PASSWORD. Creates the user if that email doesn't exist yet.
  const reset = process.env.ADMIN_RESET_PASSWORD;
  if (reset && reset.length >= 8) {
    const hash = await bcrypt.hash(reset, 10);
    const u = await db.one('SELECT id FROM users WHERE lower(email)=$1', [email]);
    if (u) await db.q('UPDATE users SET password_hash=$2 WHERE id=$1', [u.id, hash]);
    else await db.q('INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3)', [email, 'Admin', hash]);
    console.log(`[seed] Admin password reset for ${email} — remove ADMIN_RESET_PASSWORD now.`);
    return;
  }
  const exists = await db.one('SELECT id FROM users LIMIT 1');
  if (exists) return;
  const pw = pass || 'ChangeMe@123';
  await db.q('INSERT INTO users(email,name,password_hash) VALUES($1,$2,$3)', [email, 'Admin', await bcrypt.hash(pw, 10)]);
  console.log(`[seed] Admin user created: ${email}${pass ? '' : ' (default password ChangeMe@123 — change it!)'}`);
}

export { seed, ensureAdmin };
