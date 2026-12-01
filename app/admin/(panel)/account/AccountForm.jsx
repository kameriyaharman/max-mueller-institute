'use client';
import { useActionState } from 'react';
import { Save } from 'lucide-react';
import { updateAccount } from '@/lib/admin-actions';

export default function AccountForm({ email }) {
  const [state, action, pending] = useActionState(updateAccount, null);
  return (
    <form action={action} className="card aform narrow-form">
      {state?.error && <div className="flash err">{state.error}</div>}
      {state?.ok && <div className="flash ok">{state.ok}</div>}
      <div className="field"><label>Login email</label><input name="email" type="email" defaultValue={email} /></div>
      <div className="field"><label>New password</label><input name="password" type="password" autoComplete="new-password" minLength={8} /></div>
      <div className="field"><label>Repeat new password</label><input name="password2" type="password" autoComplete="new-password" /></div>
      <div className="field"><label>Current password <span className="req">*</span></label><input name="current" type="password" required autoComplete="current-password" /></div>
      <button className="btn primary" disabled={pending}><Save size={15} /> Update</button>
    </form>
  );
}
