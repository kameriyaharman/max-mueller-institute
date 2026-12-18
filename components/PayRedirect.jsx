'use client';
import { useEffect, useState } from 'react';
import { CreditCard, Loader2 } from 'lucide-react';

// After registration: show the registration number briefly, then open the Razorpay payment page.
// Runs once per registration (so the browser Back button doesn't loop back to the payment page).
export default function PayRedirect({ url, regNo, fee, seconds = 5 }) {
  const [left, setLeft] = useState(seconds);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const key = `mmi-paid-redirect-${regNo}`;
    let done = false;
    try { done = sessionStorage.getItem(key) === '1'; } catch { /* storage blocked */ }
    if (!seconds || done) return undefined;
    setActive(true);
    const t = setInterval(() => setLeft((n) => {
      if (n <= 1) {
        clearInterval(t);
        try { sessionStorage.setItem(key, '1'); } catch { /* ignore */ }
        window.location.assign(url);
        return 0;
      }
      return n - 1;
    }), 1000);
    return () => clearInterval(t);
  }, [url, regNo, seconds]);
  const pay = () => { try { sessionStorage.setItem(`mmi-paid-redirect-${regNo}`, '1'); } catch { /* ignore */ } };
  return (
    <div className="pay-redirect">
      {active && left > 0 && <p><Loader2 size={16} className="spin" /> Taking you to the secure payment page in <b>{left}</b> second{left === 1 ? '' : 's'}… Please note your registration number <b>{regNo}</b>.</p>}
      <a className="btn btn-red btn-lg" href={url} onClick={pay}><CreditCard size={18} /> Pay {fee} now</a>
      <small className="muted">Secure payment via Razorpay — UPI, cards, net banking. Please write <b>{regNo}</b> in the payment notes.</small>
    </div>
  );
}
