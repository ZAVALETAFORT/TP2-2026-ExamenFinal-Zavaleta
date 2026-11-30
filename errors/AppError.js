// Error controlado: permite informar un mensaje y su estado HTTP.
export default class AppError extends Error {
  constructor(message, statusCode = 400) {
    super(message);
    this.statusCode = statusCode;
  }
}
