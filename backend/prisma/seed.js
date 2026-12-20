import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();
const PASSWORD = 'Inkaterra2026*'; // solo para datos de prueba

async function main() {
  const passwordHash = await bcrypt.hash(PASSWORD, 12);

  const principal = await prisma.almacen.upsert({ where: { nombre: 'Reserva Amazónica · Principal' }, update: {}, create: { nombre: 'Reserva Amazónica · Principal', esPrincipal: true } });
  const norte = await prisma.almacen.upsert({ where: { nombre: 'Almacén Reserva Norte' }, update: {}, create: { nombre: 'Almacén Reserva Norte' } });
  const lodge = await prisma.almacen.upsert({ where: { nombre: 'Almacén Lodge Río' }, update: {}, create: { nombre: 'Almacén Lodge Río' } });

  const usuarios = [
    ['Carlos Medina', 'carlos.medina@inkaterra.pe', 'ALMACENERO', principal.id],
    ['Luis Paredes', 'luis.paredes@inkaterra.pe', 'COORDINADOR', principal.id],
    ['Claudia Mendoza', 'claudia.mendoza@inkaterra.pe', 'ADMINISTRADOR', principal.id],
    ['Marco Quispe', 'marco.quispe@inkaterra.pe', 'COORDINADOR', principal.id], // 2.º coordinador del principal: permite probar la regla del revisor
    ['Rosa Huamán', 'rosa.huaman@inkaterra.pe', 'ALMACENERO', norte.id],
    ['Pedro Salazar', 'pedro.salazar@inkaterra.pe', 'COORDINADOR', norte.id],
    ['Elena Ríos', 'elena.rios@inkaterra.pe', 'ADMINISTRADOR', norte.id],
    ['Jorge Salas', 'jorge.salas@inkaterra.pe', 'ALMACENERO', lodge.id],
    ['Ana Torres', 'ana.torres@inkaterra.pe', 'COORDINADOR', lodge.id],
    ['Raúl Vega', 'raul.vega@inkaterra.pe', 'ADMINISTRADOR', lodge.id],
  ];
  for (const [nombre, correo, rol, almacenId] of usuarios) {
    await prisma.usuario.upsert({ where: { correo }, update: {}, create: { nombre, correo, rol, almacenId, passwordHash } });
  }

  const proveedores = [['Distribuciones Tambopata SAC', '20512345678'], ['Agroandina del Sur EIRL', '20498765432'], ['Importadora Madre de Dios', '20455566677']];
  for (const [nombre, ruc] of proveedores) await prisma.proveedor.upsert({ where: { ruc }, update: {}, create: { nombre, ruc } });

  const productos = [
    ['ALI-00482', 'Arroz extra graneado 5 kg', 'Bolsa'], ['BAR-00091', 'Café orgánico Tambopata 500 g', 'Paquete'],
    ['LIM-00137', 'Detergente biodegradable 4 L', 'Galón'], ['ALI-00510', 'Aceite vegetal 1 L', 'Botella'],
  ];
  const prods = {};
  for (const [codigo, nombre, unidad] of productos) prods[codigo] = await prisma.producto.upsert({ where: { codigo }, update: {}, create: { codigo, nombre, unidad } });

  const inv = [['ALI-00482', principal.id, 60, 20], ['BAR-00091', principal.id, 40, 15], ['LIM-00137', principal.id, 4, 10], ['ALI-00510', principal.id, 50, 12], ['ALI-00510', norte.id, 18, 12],
    ['ALI-00482', norte.id, 12, 5], ['BAR-00091', norte.id, 8, 5], ['ALI-00482', lodge.id, 30, 10], ['ALI-00510', lodge.id, 25, 10]];
  for (const [codigo, almacenId, stock, stockMinimo] of inv) {
    const productoId = prods[codigo].id;
    await prisma.inventario.upsert({ where: { productoId_almacenId: { productoId, almacenId } }, update: {}, create: { productoId, almacenId, stock, stockMinimo } });
  }
  console.log('Seed listo. Usuarios de prueba (contraseña: %s):', PASSWORD);
  usuarios.forEach(([n, c, r]) => console.log(` - ${r.padEnd(13)} ${c}`));
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(() => prisma.$disconnect());
