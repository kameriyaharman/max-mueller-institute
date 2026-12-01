// Shared by the client form and the server (no server-only imports here)
export const DEFAULT_PACKAGES = [
  { name: 'A1', fee: 17999 }, { name: 'A2', fee: 18999 }, { name: 'B1', fee: 19999 },
  { name: 'B2', fee: 31000 }, { name: 'C1', fee: 31000 }, { name: 'C2', fee: 31000 },
  { name: 'A1 + A2', fee: 31448 }, { name: 'A1 to B1', fee: 45598 }, { name: 'A1 to B2', fee: 65998 },
  { name: 'A1 to C1', fee: 95198 }, { name: 'A2 + B1', fee: 33148 }, { name: 'A2 + B2', fee: 42499 },
  { name: 'B1 + B2', fee: 43349 }, { name: 'A1 to C2', fee: 127497 },
];
export const BATCH_TYPES = ['Regular — 3 months', 'Weekend — 4 months', 'Fast Track — 2.5 months'];
export const MODES = ['Online', 'Offline (Classroom at Hauz Khas)'];
export const REG_STATUS = ['Submitted', 'Verified', 'Rejected'];
export const ADMISSION_STATUS = ['Pending', 'Confirmed', 'Waitlisted', 'Cancelled'];
export const PAYMENT_STATUS = ['Pending', 'Partially Paid', 'Paid', 'Refunded'];

const toInt = (v) => { const n = parseInt(String(v ?? '').replace(/[^\d]/g, ''), 10); return Number.isFinite(n) ? n : null; };
export function packagesFrom(g) {
  const list = (Array.isArray(g?.reg_packages) ? g.reg_packages : [])
    .map((p) => ({ name: String(p.name || '').trim(), fee: toInt(p.fee) })).filter((p) => p.name && p.fee);
  return list.length ? list : DEFAULT_PACKAGES;
}
export const inr = (n) => (n == null ? '' : '₹' + Number(n).toLocaleString('en-IN'));
// First level of a package ("A1 to B2" → "A1") — used to show matching batches
export const firstLevel = (name) => (String(name).match(/[ABC][12]/) || [''])[0];

