export function registrarHistorial(db, { tipo, codigo, accion, detalle, estado, usuarioId }) {
  return db.historialAccion.create({
    data: { tipo, documentoCodigo: codigo, accion, detalle: detalle ?? null, estadoResultante: estado ?? null, usuarioId },
  });
}
