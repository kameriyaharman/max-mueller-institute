// Client-provided policy pages (Dec 2026). Applied by migration; editable later in Admin → Pages & SEO.
const CONTACT = `<h2>Contact information</h2>
<p><strong>Max Mueller Institute</strong><br>G-4, First Floor, Hauz Khas, New Delhi – 110016, India.</p>
<p>Email: <a href="mailto:info@maxmuellerinstitute.com">info@maxmuellerinstitute.com</a><br>Phone: <a href="tel:+919899984123">+91-9899984123</a> / <a href="tel:+919873924123">+91-9873924123</a></p>`;

export const LEGAL_PAGES = [
  {
    slug: 'refund-and-cancellation-policy', title: 'Refund & Admission Cancellation Policy', sort: 30,
    h1: 'Refund & Admission Cancellation', h1_accent: 'Policy',
    intro: 'Max Mueller Institute · Last updated: 2 December 2026',
    meta_title: 'Refund & Admission Cancellation Policy | Max Mueller Institute',
    meta_desc: 'Refund and admission cancellation policy of Max Mueller Institute, Hauz Khas, New Delhi — course fees, batch changes, cancellations and refund requests.',
    body: `<p><strong>Students are advised to carefully review this policy before registering and making payment.</strong></p>
<h2>1. Non-refundable course fees</h2>
<p>Course fees paid to Max Mueller Institute are generally non-refundable and non-transferable.</p>
<p>If a student voluntarily decides to discontinue or withdraw from a course after making payment, no full or partial refund will ordinarily be provided, subject to applicable law.</p>
<h2>2. Student cancellation</h2>
<p>Refunds will not ordinarily be provided if a student:</p>
<ul><li>Changes their mind after registration.</li><li>Decides not to join the course.</li><li>Discontinues classes after commencement.</li><li>Cannot attend classes due to personal or professional commitments.</li><li>Remains absent or stops attending classes.</li></ul>
<h2>3. Batch or course changes</h2>
<p>Requests for batch changes or course transfers are subject to prior approval and batch availability. Approval is not guaranteed.</p>
<h2>4. Cancellation by the institute</h2>
<p>If the institute cancels a confirmed course and cannot provide the agreed service or a mutually acceptable alternative, the applicable refund or adjustment will be handled in accordance with applicable law and admission terms.</p>
<h2>5. Duplicate or excess payments</h2>
<p>Verified duplicate or excess payments will be reviewed separately for adjustment or refund.</p>
<h2>6. Refund requests</h2>
<p>Payment-related requests must be submitted in writing to <a href="mailto:info@maxmuellerinstitute.com">info@maxmuellerinstitute.com</a>.</p>
<p>Please include your name, registration number, course details and payment reference.</p>
<h2>7. Important notice</h2>
<p>By proceeding with admission and payment, students acknowledge that they have read and understood this policy, subject to applicable law.</p>
${CONTACT}`,
  },
  {
    slug: 'disclaimer', title: 'Disclaimer', sort: 31,
    h1: 'Disclaimer', h1_accent: '',
    intro: 'Max Mueller Institute · Last updated: 2 December 2026',
    meta_title: 'Disclaimer | Max Mueller Institute',
    meta_desc: 'Disclaimer for the Max Mueller Institute website — course information, learning outcomes, examinations, study abroad, Ausbildung, visas and external links.',
    body: `<p>The information provided on the Max Mueller Institute website is for general educational and informational purposes.</p>
<h2>1. Course information</h2>
<p>Course fees, schedules, duration and batch availability may change. Students should confirm the latest information before admission.</p>
<h2>2. Learning outcomes</h2>
<p>Individual learning progress depends on attendance, practice and participation. The institute does not guarantee a particular language proficiency level or examination result.</p>
<h2>3. Examinations</h2>
<p>External examination registration, eligibility, fees and results are determined by the respective examination providers.</p>
<h2>4. Study abroad</h2>
<p>Information about studying in Germany is provided for general guidance. University admission decisions are made by the respective educational institutions.</p>
<h2>5. Ausbildung and employment</h2>
<p>Guidance related to Ausbildung and career opportunities does not guarantee an Ausbildung contract, employment offer, job placement or salary.</p>
<h2>6. Visa and immigration</h2>
<p>Visa and immigration decisions are made by the relevant government authorities. The institute does not guarantee visa approval.</p>
<h2>7. Student testimonials</h2>
<p>Testimonials and student experiences represent individual opinions and do not guarantee identical results for other students.</p>
<h2>8. External websites</h2>
<p>Our website may contain links to external websites. We are not responsible for their content, services or policies.</p>
<h2>9. Updates</h2>
<p>We may update this Disclaimer whenever necessary. Changes will be published on this page.</p>
${CONTACT.replace('<h2>Contact information</h2>', '<h2>10. Contact information</h2>')}`,
  },
  {
    slug: 'terms-of-use', title: 'Terms & Conditions', sort: 20,
    h1: 'Terms &', h1_accent: 'Conditions',
    intro: 'Max Mueller Institute · Last updated: 2 December 2026',
    meta_title: 'Terms & Conditions | Max Mueller Institute',
    meta_desc: 'Terms & Conditions of Max Mueller Institute, Hauz Khas, New Delhi — courses, registration and admission, batch durations, fees, payments and student conduct.',
    body: `<p>By accessing our website or registering for a course, you agree to the following Terms &amp; Conditions.</p>
<h2>1. Courses offered</h2>
<p>Max Mueller Institute offers German language courses from A1 to C2 through online classes and classroom learning at Hauz Khas, New Delhi.</p>
<h2>2. Registration and admission</h2>
<p>Students must provide accurate information during registration. Submission of a registration form does not automatically confirm admission. Admission is confirmed after verification by the institute.</p>
<h2>3. Course duration</h2>
<p>Our advertised batch formats are:</p>
<ul><li><strong>Regular Batch:</strong> 3 Months</li><li><strong>Weekend Batch:</strong> 4 Months</li><li><strong>Fast Track Batch:</strong> 2.5 Months</li></ul>
<p>Batch commencement and availability are subject to confirmation.</p>
<h2>4. Course fees</h2>
<p>Applicable course fees are communicated or displayed during registration.</p>
<p>Advertised course fees include GST and course books. External examination fees are not included unless specifically mentioned.</p>
<h2>5. Payment terms</h2>
<p>Payments must be made through authorised payment methods. Installment facilities are subject to prior approval. Payments are considered received only after verification.</p>
<h2>6. Attendance and student conduct</h2>
<p>Students are expected to attend classes regularly, participate in learning activities and maintain respectful behaviour towards teachers, staff and fellow students.</p>
<h2>7. Course materials</h2>
<p>Students are expected to use course materials responsibly and follow the academic instructions provided by the institute.</p>
<h2>8. Examination and learning outcomes</h2>
<p>The institute does not guarantee examination results, passing scores or any specific learning outcome. External examination registration and results are subject to the respective examination provider.</p>
<h2>9. Study abroad and career opportunities</h2>
<p>The institute does not guarantee university admission, employment, job placement, Ausbildung contracts or visa approval.</p>
<h2>10. Cancellation and refunds</h2>
<p>All payments are subject to the <a href="/refund-and-cancellation-policy">Refund &amp; Admission Cancellation Policy</a> published on our website.</p>
<h2>11. Changes to courses</h2>
<p>The institute may make reasonable changes to course schedules and batch availability. Students will be informed of relevant changes.</p>
<h2>12. Governing law</h2>
<p>These Terms &amp; Conditions are governed by the laws of India. Subject to applicable law, courts having competent jurisdiction in New Delhi shall have jurisdiction over disputes.</p>
${CONTACT.replace('<h2>Contact information</h2>', '<h2>13. Contact information</h2>')}`,
  },
  {
    slug: 'privacy-policy', title: 'Privacy Policy', sort: 10,
    h1: 'Privacy', h1_accent: 'Policy',
    intro: 'Max Mueller Institute · Last updated: 2 December 2026',
    meta_title: 'Privacy Policy | Max Mueller Institute',
    meta_desc: 'How Max Mueller Institute collects, uses, shares and protects the personal information of visitors, students and applicants.',
    body: `<p>Max Mueller Institute respects the privacy of visitors, students and applicants using our website, <a href="https://www.maxmuellerinstitute.com/">https://www.maxmuellerinstitute.com/</a>.</p>
<h2>1. Information we collect</h2>
<p>We may collect:</p>
<ul><li>Full name and date of birth.</li><li>Mobile number, WhatsApp number and email address.</li><li>Residential and permanent address.</li><li>Course selection and registration details.</li><li>Payment and transaction information.</li></ul>
<h2>2. Use of information</h2>
<p>We use collected information to:</p>
<ul><li>Respond to course enquiries.</li><li>Process registrations and admissions.</li><li>Maintain student records.</li><li>Communicate batch schedules and course updates.</li><li>Verify payments and issue receipts.</li><li>Improve our website and services.</li></ul>
<h2>3. Information sharing</h2>
<p>We do not sell personal information. Information may be shared with authorised service providers where necessary for website operations, payment processing, communication or legal compliance.</p>
<h2>4. Data security</h2>
<p>We take reasonable measures to protect personal information against unauthorised access, loss or misuse.</p>
<h2>5. Children's information</h2>
<p>For courses intended for children aged 8–16, registration should be completed with the involvement and consent of a parent or legal guardian, as applicable.</p>
<h2>6. Cookies</h2>
<p>Our website may use cookies to improve functionality and user experience. Visitors can manage cookies through their browser settings.</p>
<h2>7. Your rights</h2>
<p>You may request access to, correction of or deletion of your personal information, subject to applicable law.</p>
<h2>8. Policy updates</h2>
<p>We may update this Privacy Policy from time to time. Changes will be published on this page.</p>
${CONTACT.replace('<h2>Contact information</h2>', '<h2>9. Contact us</h2>')}`,
  },
];
