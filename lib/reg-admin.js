// Shared filter for the admin list and CSV export
export function regWhere(sp) {
  const where = []; const params = [];
  const add = (sql, v) => { params.push(v); where.push(sql.replace(/\$\?/g, `$${params.length}`)); };
  const q = String(sp?.q || '').trim();
  if (q) add('(reg_no ILIKE $? OR name ILIKE $? OR mobile ILIKE $? OR whatsapp ILIKE $? OR email ILIKE $? OR course ILIKE $?)', `%${q}%`);
  for (const k of ['reg_status', 'admission_status', 'payment_status']) if (sp?.[k]) add(`${k}=$?`, String(sp[k]));
  return { sql: where.length ? 'WHERE ' + where.join(' AND ') : '', params, q };
}
