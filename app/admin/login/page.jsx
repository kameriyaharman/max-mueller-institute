import { getGeneral } from '@/lib/data';
import LoginForm from './LoginForm';

export default async function Login() {
  const g = await getGeneral();
  return (
    <div className="login-body">
      <div className="login">
        {g.logo && <img src={g.logo} alt="" className="login-logo" />}
        <h1>Admin login</h1>
        <p className="muted">{g.site_name}</p>
        <LoginForm />
      </div>
    </div>
  );
}
