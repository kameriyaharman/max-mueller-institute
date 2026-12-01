// Admin field definitions. Every editable thing on the site is described here.
import { ICON_NAMES } from './icon-names.js';

const SEO = [
  { name: 'meta_title', label: 'SEO title', type: 'text', help: 'Shown in Google results & browser tab. ~50–60 characters.', counter: 60, group: 'SEO' },
  { name: 'meta_desc', label: 'Meta description', type: 'textarea', rows: 2, help: '~140–160 characters.', counter: 160, group: 'SEO' },
];
const AVAIL = [['open', 'Open'], ['few', 'Few seats'], ['full', 'Full']];
const ICONS = ICON_NAMES.map((n) => [n, n]);

const resources = {
  courses: {
    title: 'Courses', singular: 'Course', table: 'courses', order: 'sort, id',
    columns: [['code', 'Level'], ['name', 'Name'], ['tag', 'Tag'], ['fee', 'Fee', 'inr'], ['duration', 'Duration'], ['published', 'Live', 'bool']],
    view: (r) => `/${r.slug}`,
    fields: [
      { name: 'code', label: 'Level code', type: 'text', required: true, half: true, help: 'e.g. A1, B2.1' },
      { name: 'name', label: 'Course name', type: 'text', required: true, half: true, help: 'e.g. German A1' },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'name', required: true, half: true, help: 'Page address: /german-a1-course' },
      { name: 'tag', label: 'Tag', type: 'text', half: true, help: 'Beginner, Elementary…' },
      { name: 'short_desc', label: 'Short description (cards)', type: 'textarea', rows: 2 },
      { name: 'hero_intro', label: 'Course page intro', type: 'textarea', rows: 2 },
      { name: 'duration', label: 'Duration', type: 'text', half: true },
      { name: 'mode', label: 'Mode', type: 'text', half: true },
      { name: 'fee', label: 'Fee (₹, number only)', type: 'number', half: true, help: 'Leave empty to show the text below instead' },
      { name: 'fee_text', label: 'Fee text (if no number)', type: 'text', half: true, help: 'e.g. On request' },
      { name: 'image', label: 'Course image', type: 'image' },
      { name: 'objectives', label: 'Course objectives', type: 'lines', help: 'One per line' },
      { name: 'audience', label: 'Who should join', type: 'lines', help: 'One per line' },
      { name: 'learn', label: 'What you will learn', type: 'repeater', fields: [{ name: 'title', label: 'Skill' }, { name: 'desc', label: 'Description' }] },
      { name: 'study_material', label: 'Study material', type: 'textarea', rows: 2 },
      { name: 'trainer_id', label: 'Trainer', type: 'ref', ref: 'trainers', refLabel: 'name', half: true },
      { name: 'next_course_id', label: 'Next level', type: 'ref', ref: 'courses', refLabel: 'name', half: true },
      { name: 'faqs', label: 'FAQs', type: 'repeater', fields: [{ name: 'q', label: 'Question' }, { name: 'a', label: 'Answer', textarea: true }] },
      { name: 'body_html', label: 'Detailed course content (SEO text)', type: 'html' },
      { name: 'sort', label: 'Sort order', type: 'number', half: true },
      { name: 'published', label: 'Published', type: 'bool', half: true },
      ...SEO,
    ],
  },
  batches: {
    title: 'Batches', singular: 'Batch', table: 'batches', order: 'start_date DESC NULLS LAST, sort',
    listSql: `SELECT b.*, c.name course_name FROM batches b LEFT JOIN courses c ON c.id=b.course_id ORDER BY b.start_date DESC NULLS LAST, b.sort`,
    columns: [['course_name', 'Course'], ['start_date', 'Start', 'date'], ['days', 'Days'], ['timing', 'Timing'], ['mode', 'Mode'], ['availability', 'Seats'], ['published', 'Live', 'bool']],
    help: 'Batches whose start date has passed are hidden from the website automatically.',
    fields: [
      { name: 'course_id', label: 'Course', type: 'ref', ref: 'courses', refLabel: 'name', required: true, half: true },
      { name: 'start_date', label: 'Start date', type: 'date', half: true },
      { name: 'days', label: 'Days', type: 'text', half: true, help: 'Mon – Fri / Sat – Sun' },
      { name: 'timing', label: 'Timing', type: 'text', half: true, help: '7:00 – 8:30 PM' },
      { name: 'mode', label: 'Mode', type: 'select', options: [['Online', 'Online'], ['Offline', 'Offline'], ['Online + Offline', 'Online + Offline']], half: true },
      { name: 'availability', label: 'Availability', type: 'select', options: AVAIL, half: true },
      { name: 'label', label: 'Batch name (optional)', type: 'text', half: true, help: 'Morning / Evening / Weekend' },
      { name: 'sort', label: 'Sort order', type: 'number', half: true },
      { name: 'published', label: 'Published', type: 'bool' },
    ],
  },
  trainers: {
    title: 'Trainers', singular: 'Trainer', table: 'trainers', order: 'sort, id',
    columns: [['name', 'Name'], ['role', 'Role'], ['qualification', 'Qualification'], ['published', 'Live', 'bool']],
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, half: true },
      { name: 'role', label: 'Role', type: 'text', half: true },
      { name: 'photo', label: 'Photo', type: 'image' },
      { name: 'experience', label: 'Experience', type: 'text', half: true },
      { name: 'qualification', label: 'Qualification', type: 'text', half: true },
      { name: 'specialization', label: 'Specialization', type: 'text' },
      { name: 'bio', label: 'Short bio', type: 'textarea', rows: 3 },
      { name: 'sort', label: 'Sort order', type: 'number', half: true },
      { name: 'published', label: 'Published', type: 'bool', half: true },
    ],
  },
  reviews: {
    title: 'Reviews', singular: 'Review', table: 'reviews', order: 'sort, id',
    columns: [['name', 'Student'], ['meta', 'Course'], ['quote', 'Quote'], ['show_home', 'Home', 'bool'], ['published', 'Live', 'bool']],
    fields: [
      { name: 'name', label: 'Student name', type: 'text', required: true, half: true },
      { name: 'meta', label: 'Subtitle', type: 'text', half: true, help: 'e.g. A2 course · Engineer' },
      { name: 'quote', label: 'Short quote (shown on cards)', type: 'textarea', rows: 2, required: true },
      { name: 'full_text', label: 'Full review (optional)', type: 'textarea', rows: 4 },
      { name: 'course_id', label: 'Related course', type: 'ref', ref: 'courses', refLabel: 'name', half: true },
      { name: 'rating', label: 'Rating (1–5)', type: 'number', half: true },
      { name: 'show_home', label: 'Show on home page', type: 'bool', half: true },
      { name: 'published', label: 'Published', type: 'bool', half: true },
      { name: 'sort', label: 'Sort order', type: 'number', half: true },
    ],
  },
  posts: {
    title: 'Blog posts', singular: 'Post', table: 'posts', order: 'published_at DESC',
    columns: [['title', 'Title'], ['category', 'Category'], ['published_at', 'Date', 'date'], ['published', 'Live', 'bool']],
    view: (r) => `/blog/${r.slug}`, searchable: ['title', 'category'],
    fields: [
      { name: 'title', label: 'Title', type: 'text', required: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true, help: '/blog/your-slug' },
      { name: 'category', label: 'Category', type: 'text', half: true },
      { name: 'image', label: 'Featured image', type: 'image' },
      { name: 'excerpt', label: 'Excerpt', type: 'textarea', rows: 2 },
      { name: 'body_html', label: 'Content', type: 'html' },
      { name: 'published_at', label: 'Publish date', type: 'date', half: true },
      { name: 'published', label: 'Published', type: 'bool', half: true },
      ...SEO,
    ],
  },
  pages: {
    title: 'Pages', singular: 'Page', table: 'pages', order: 'core DESC, sort, id',
    columns: [['title', 'Page'], ['slug', 'URL'], ['menu_group', 'Group'], ['core', 'Core', 'bool'], ['published', 'Live', 'bool']],
    help: 'Core pages (home, courses, contact…) have a fixed layout — here you edit their heading, intro, extra text and SEO. Their sections are edited under “Page sections”. Other pages are fully editable.',
    view: (r) => (r.slug === 'home' ? '/' : `/${r.slug}`),
    noDelete: (r) => r.core,
    fields: [
      { name: 'title', label: 'Page name', type: 'text', required: true, half: true },
      { name: 'slug', label: 'URL slug', type: 'slug', from: 'title', required: true, half: true, lockIf: 'core' },
      { name: 'h1', label: 'Main heading (H1)', type: 'text', half: true },
      { name: 'h1_accent', label: 'Heading accent (yellow italic)', type: 'text', half: true },
      { name: 'intro', label: 'Intro line', type: 'textarea', rows: 2 },
      { name: 'image', label: 'Top image (optional)', type: 'image' },
      { name: 'body_html', label: 'Content', type: 'html' },
      { name: 'menu_group', label: 'Show in menu group', type: 'select', options: [['', '— none —'], ['programs', 'Programs (Courses menu + footer)'], ['cities', 'Cities (footer)'], ['legal', 'Legal (no sidebar)']], half: true },
      { name: 'sort', label: 'Sort order', type: 'number', half: true },
      { name: 'published', label: 'Published', type: 'bool' },
      { name: 'og_image', label: 'Social share image', type: 'image', group: 'SEO' },
      ...SEO,
    ],
  },
  redirects: {
    title: 'Redirects', singular: 'Redirect', table: 'redirects', order: 'from_path',
    columns: [['from_path', 'From'], ['to_path', 'To'], ['code', 'Code']],
    help: 'Old website URLs are redirected (301) to the new pages so Google rankings are kept.',
    fields: [
      { name: 'from_path', label: 'From path', type: 'text', required: true, help: 'e.g. /old-page' },
      { name: 'to_path', label: 'To path or URL', type: 'text', required: true },
      { name: 'code', label: 'Type', type: 'select', options: [['301', '301 Permanent'], ['302', '302 Temporary']] },
    ],
  },
};

const settingsForms = {
  general: {
    title: 'Site settings', fields: [
      { name: 'site_name', label: 'Institute name', type: 'text', half: true },
      { name: 'tagline', label: 'Header tagline', type: 'text', half: true },
      { name: 'logo', label: 'Logo', type: 'image', half: true },
      { name: 'favicon', label: 'Favicon (optional)', type: 'image', half: true },
      { name: 'phone1', label: 'Phone 1', type: 'text', half: true },
      { name: 'phone2', label: 'Phone 2', type: 'text', half: true },
      { name: 'email', label: 'Email', type: 'text', half: true },
      { name: 'whatsapp', label: 'WhatsApp number (with country code, digits only)', type: 'text', half: true },
      { name: 'whatsapp_message', label: 'WhatsApp pre-filled message', type: 'textarea', rows: 2 },
      { name: 'address', label: 'Full address', type: 'text' },
      { name: 'address_short', label: 'Short location (top bar)', type: 'text', half: true },
      { name: 'hours', label: 'Opening hours', type: 'text', half: true },
      { name: 'map_embed', label: 'Google Map embed URL', type: 'text', help: 'Google Maps → Share → Embed → copy only the src URL' },
      { name: 'footer_tagline', label: 'Footer tagline', type: 'text', half: true },
      { name: 'payment_link', label: 'Online fee payment link', type: 'text', half: true },
      { name: 'footer_about', label: 'Footer about text', type: 'textarea', rows: 2 },
      { name: 'facebook', label: 'Facebook', type: 'text', half: true, group: 'Social' },
      { name: 'instagram', label: 'Instagram', type: 'text', half: true, group: 'Social' },
      { name: 'youtube', label: 'YouTube', type: 'text', half: true, group: 'Social' },
      { name: 'linkedin', label: 'LinkedIn', type: 'text', half: true, group: 'Social' },
      { name: 'telegram', label: 'Telegram', type: 'text', half: true, group: 'Social' },
      { name: 'twitter', label: 'X / Twitter', type: 'text', half: true, group: 'Social' },
      { name: 'gtm_id', label: 'Google Tag Manager ID', type: 'text', half: true, group: 'SEO & tracking' },
      { name: 'ga_id', label: 'Google Analytics 4 ID (optional)', type: 'text', half: true, group: 'SEO & tracking' },
      { name: 'google_verification', label: 'Google Search Console verification code', type: 'text', group: 'SEO & tracking' },
      { name: 'default_og_image', label: 'Default social share image', type: 'image', group: 'SEO & tracking' },
    ],
  },
  home: {
    title: 'Home page', fields: [
      { name: 'hero_badge', label: 'Hero badge', type: 'text', group: 'Hero' },
      { name: 'hero_sub', label: 'Hero sub-heading', type: 'textarea', rows: 2, group: 'Hero', help: 'Hero heading itself is edited in Pages → Home (H1).' },
      { name: 'hero_meta', label: 'Hero info line', type: 'text', group: 'Hero', help: 'Separate items with | e.g. A1–C2 | Online & Offline | Hauz Khas, Delhi' },
      { name: 'hero_image', label: 'Hero main image', type: 'image', half: true, group: 'Hero' },
      { name: 'hero_image2', label: 'Hero small image', type: 'image', half: true, group: 'Hero' },
      { name: 'hero_card_title', label: 'Hero card title', type: 'text', half: true, group: 'Hero' },
      { name: 'hero_card_sub', label: 'Hero card text', type: 'text', half: true, group: 'Hero' },
      { name: 'features', label: 'Feature strip', type: 'repeater', group: 'Hero', fields: [{ name: 'icon', label: 'Icon', options: ICONS }, { name: 'title', label: 'Title' }, { name: 'desc', label: 'Text' }] },
      { name: 'courses_title', label: 'Courses heading', type: 'text', half: true, group: 'Courses' },
      { name: 'courses_accent', label: 'Courses accent', type: 'text', half: true, group: 'Courses' },
      { name: 'courses_sub', label: 'Courses sub-text', type: 'text', group: 'Courses' },
      { name: 'who_title', label: 'Who-is-it-for heading', type: 'text', half: true, group: 'Who is it for' },
      { name: 'who_accent', label: 'Accent', type: 'text', half: true, group: 'Who is it for' },
      { name: 'who_sub', label: 'Sub-text', type: 'textarea', rows: 2, group: 'Who is it for' },
      { name: 'audiences', label: 'Audience cards', type: 'repeater', group: 'Who is it for', fields: [{ name: 'icon', label: 'Icon', options: ICONS }, { name: 'title', label: 'Title' }, { name: 'desc', label: 'Text' }] },
      { name: 'who_images', label: 'Collage images (3)', type: 'images', group: 'Who is it for' },
      { name: 'why_title', label: 'Why-choose heading', type: 'text', half: true, group: 'Why choose us' },
      { name: 'why_accent', label: 'Accent', type: 'text', half: true, group: 'Why choose us' },
      { name: 'why_points', label: 'Points', type: 'lines', group: 'Why choose us' },
      { name: 'why_image', label: 'Image', type: 'image', half: true, group: 'Why choose us' },
      { name: 'why_badge', label: 'Image badge text', type: 'text', half: true, group: 'Why choose us' },
      { name: 'levels_title', label: 'Levels heading', type: 'text', group: 'Levels & Study in Germany' },
      { name: 'levels_html', label: 'Levels text', type: 'html', group: 'Levels & Study in Germany' },
      { name: 'study_title', label: 'Study in Germany heading', type: 'text', group: 'Levels & Study in Germany' },
      { name: 'study_html', label: 'Study in Germany text', type: 'html', group: 'Levels & Study in Germany' },
      { name: 'cta_eyebrow', label: 'CTA small label', type: 'text', half: true, group: 'Bottom call-to-action (all pages)' },
      { name: 'cta_title', label: 'CTA heading', type: 'text', half: true, group: 'Bottom call-to-action (all pages)' },
      { name: 'cta_accent', label: 'CTA accent', type: 'text', half: true, group: 'Bottom call-to-action (all pages)' },
      { name: 'cta_sub', label: 'CTA text', type: 'text', half: true, group: 'Bottom call-to-action (all pages)' },
    ],
  },
  online: {
    title: 'Online classes page', fields: [
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'eyebrow', label: 'Small label', type: 'text', half: true },
      { name: 'title', label: 'Heading', type: 'text', half: true },
      { name: 'accent', label: 'Heading accent', type: 'text', half: true },
      { name: 'features', label: 'What you get (one per line)', type: 'lines' },
      { name: 'steps_title', label: 'How it works heading', type: 'text', half: true },
      { name: 'steps_sub', label: 'How it works sub-line', type: 'text', half: true },
      { name: 'steps', label: 'How it works steps', type: 'repeater', fields: [{ name: 'title', label: 'Title' }, { name: 'desc', label: 'Text' }] },
    ],
  },
  hauzkhas: {
    title: 'Hauz Khas centre page', fields: [
      { name: 'how_to_reach', label: 'How to reach', type: 'text' },
      { name: 'photos', label: 'Centre photos (4)', type: 'images' },
      { name: 'features', label: 'Features', type: 'lines' },
    ],
  },
  exam: {
    title: 'Exam preparation page', fields: [
      { name: 'skills', label: 'Skill cards', type: 'repeater', fields: [{ name: 'icon', label: 'Icon', options: ICONS }, { name: 'title', label: 'Title' }, { name: 'desc', label: 'Text' }] },
      { name: 'note', label: 'Note', type: 'textarea', rows: 2 },
      { name: 'goals_title', label: 'Goals heading', type: 'text', half: true },
      { name: 'goals_accent', label: 'Goals accent', type: 'text', half: true },
      { name: 'goals_sub', label: 'Goals sub-text', type: 'textarea', rows: 2 },
      { name: 'goals', label: 'Goal cards', type: 'repeater', fields: [{ name: 'icon', label: 'Icon', options: ICONS }, { name: 'title', label: 'Title' }, { name: 'desc', label: 'Text' }] },
    ],
  },
  about: {
    title: 'About page', fields: [
      { name: 'image', label: 'Image', type: 'image' },
      { name: 'who_html', label: 'Who we are', type: 'html' },
      { name: 'mission', label: 'Mission', type: 'textarea', rows: 3 },
      { name: 'vision', label: 'Vision', type: 'textarea', rows: 3 },
      { name: 'google_reviews_url', label: 'Google reviews link', type: 'text', half: true },
      { name: 'video_url', label: 'Video testimonials link', type: 'text', half: true },
    ],
  },
};

export { resources, settingsForms };

// ---- Nov 2026: meta keywords + custom schema per page, registration options ----
const KW_FIELD = { name: 'meta_keywords', label: 'Meta keywords', type: 'textarea', rows: 2, help: 'Comma separated, e.g. German classes in Delhi, learn German online. Empty = site default keywords.', group: 'SEO' };
const SCHEMA_FIELD = { name: 'schema_json', label: 'Extra schema markup (JSON-LD)', type: 'textarea', rows: 6, help: 'Optional. Paste JSON-LD for this page only (with or without the <script> tag). Invalid JSON is ignored.', group: 'SEO' };
for (const k of ['courses', 'posts', 'pages']) resources[k].fields.push(KW_FIELD, SCHEMA_FIELD);
settingsForms.general.fields.push(
  { name: 'meta_keywords', label: 'Default meta keywords (all pages)', type: 'textarea', rows: 2, help: 'Used on pages that have no keywords of their own.', group: 'SEO & tracking' },
  { name: 'schema_json', label: 'Site-wide extra schema markup (JSON-LD)', type: 'textarea', rows: 6, help: 'Optional. Added to every page. Organization, breadcrumb, course and FAQ schema are already added automatically.', group: 'SEO & tracking' },
  { name: 'enroll_courses', label: 'Enroll Now — course options', type: 'lines', help: 'One per line, e.g. A1', group: 'Registration form' },
  { name: 'reg_modules', label: 'Level / module options', type: 'lines', help: 'One per line, e.g. A1 Level Fee: ₹16,999', group: 'Registration form' },
);
// Page URLs are editable (home stays /); old URLs redirect automatically
for (const f of resources.pages.fields) if (f.name === 'slug') { delete f.lockIf; f.help = 'Page address, e.g. online-german-classes → /online-german-classes. After a change the old URL redirects (301) to the new one. The home page always stays at /.'; }
for (const f of resources.courses.fields) if (f.name === 'slug') f.help = 'Page address, e.g. german-a1-course → /german-a1-course. After a change the old URL redirects (301) to the new one.';
for (const f of resources.posts.fields) if (f.name === 'slug') f.help = '/blog/your-slug — after a change the old URL redirects (301) to the new one.';

settingsForms.about.fields.unshift({ name: 'since', label: 'Teaching German since (year)', type: 'text', half: true, help: 'Shown on the About page, e.g. 2018' });
settingsForms.general.fields.push({ name: 'combo_fees', label: 'Combo packs (fee table)', type: 'repeater', group: 'Fees', fields: [{ name: 'name', label: 'Levels, e.g. A1 + A2' }, { name: 'fee', label: 'Fee, e.g. ₹31,448' }] });

// ---- Dec 2026: student registration page ----
settingsForms.general.fields.push(
  { name: 'reg_packages', label: 'Registration — courses / packages & fees', type: 'repeater', group: 'Registration form', help: 'Shown on /registration. Fee in rupees, numbers only (e.g. 17999). Empty = default list.', fields: [{ name: 'name', label: 'Course / package, e.g. A1 to B1' }, { name: 'fee', label: 'Fee, e.g. 45598' }] },
  { name: 'admissions_email', label: 'Admissions email (new registration alerts)', type: 'text', half: true, group: 'Registration form', help: 'Empty = the main site email.' },
  { name: 'admission_policy_url', label: 'Admission / Cancellation Policy link', type: 'text', half: true, group: 'Registration form', help: 'e.g. /admission-policy — linked in the registration declarations.' },
);
