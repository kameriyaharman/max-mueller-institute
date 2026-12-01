'use client';
import { useActionState } from 'react';
import { LogIn, Mail, KeyRound } from 'lucide-react';
import { login } from '@/lib/admin-actions';

export default function LoginForm() {
  const [state, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="login-form">
      {state?.error && <div className="flash err">{state.error}</div>}
      <label>Email<span className="in-ic"><Mail size={16} /><input name="email" type="email" required autoComplete="username" /></span></label>
      <label>Password<span className="in-ic"><KeyRound size={16} /><input name="password" type="password" required autoComplete="current-password" /></span></label>
      <button className="btn primary" disabled={pending}><LogIn size={16} /> {pending ? 'Logging in…' : 'Log in'}</button>
    </form>
  );
}
