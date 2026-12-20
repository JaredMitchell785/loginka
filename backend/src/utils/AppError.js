export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
  static badRequest(m, d) { return new AppError(400, m, d); }
  static unauthorized(m = 'No autenticado') { return new AppError(401, m); }
  static forbidden(m = 'No tienes permisos para esta acción') { return new AppError(403, m); }
  static notFound(m = 'Recurso no encontrado') { return new AppError(404, m); }
  static conflict(m) { return new AppError(409, m); }
}
