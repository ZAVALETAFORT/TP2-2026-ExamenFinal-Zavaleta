import AppError from "../errors/AppError.js";

// Consulta por clave. Si no existe, genera un error de aplicación.
export default async function getById(id, dao) {
  const record = await dao.getById(id);
  if (!record) throw new AppError("Recurso inexistente", 404);
  return record;
}
