// Genera códigos correlativos por año: OC-2026-0001
export async function nextCode(db, model, prefix) {
  const year = new Date().getFullYear();
  const start = `${prefix}-${year}-`;
  const last = await db[model].findFirst({
    where: { codigo: { startsWith: start } },
    orderBy: { codigo: 'desc' },
    select: { codigo: true },
  });
  const n = last ? parseInt(last.codigo.slice(start.length), 10) + 1 : 1;
  return `${start}${String(n).padStart(4, '0')}`;
}
