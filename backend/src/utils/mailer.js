// CU-21: Servidor de Correo (actor secundario). En desarrollo se simula: se registra en BD y consola.
// Para producción, reemplazar el cuerpo de enviar() por nodemailer/SMTP.
export async function enviarCorreo(db, { destinatario, asunto, mensaje }) {
  console.log(`[correo simulado] → ${destinatario} | ${asunto}`);
  return db.notificacion.create({ data: { destinatario, asunto, mensaje, enviado: true } });
}
