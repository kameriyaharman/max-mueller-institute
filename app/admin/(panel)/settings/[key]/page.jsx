import { notFound } from 'next/navigation';
import AdminForm from '@/components/admin/AdminForm';
import { settingsForms } from '@/lib/admin-config';
import { saveSettings } from '@/lib/admin-actions';
import * as db from '@/lib/db';

export default async function SettingsPage({ params }) {
  const { key } = await params;
  const form = settingsForms[key];
  if (!form) notFound();
  const values = await db.getSetting(key);
  return (
    <>
      <div className="page-head"><h1>{form.title}</h1></div>
      <AdminForm action={saveSettings.bind(null, key)} fields={form.fields} values={values} />
    </>
  );
}
