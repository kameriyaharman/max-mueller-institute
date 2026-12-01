import { getSession } from '@/lib/auth';
import AccountForm from './AccountForm';

export default async function Account() {
  const s = await getSession();
  return (
    <>
      <div className="page-head"><h1>My account</h1></div>
      <AccountForm email={s.email} />
    </>
  );
}
