import AppError from "../errors/AppError.js";

// Convierte los errores en respuestas JSON con su estado HTTP.
export default function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);
  // Respeta el mensaje y estado de los errores controlados.
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ errorMsg: err.message });
  }
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({ errorMsg: "JSON inválido" });
  }
  if (Number.isInteger(err.status) && err.status >= 400 && err.status < 500) {
    return res.status(err.status).json({ errorMsg: "Solicitud inválida" });
  }
  // Registra errores inesperados sin exponer su detalle al cliente.
  console.error(err);
  res.status(500).json({ errorMsg: "Error interno del servidor" });
}
