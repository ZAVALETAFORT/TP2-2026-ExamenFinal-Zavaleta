import AppError from "../errors/AppError.js";

// Borra el recurso y permite limpiar registros relacionados por inyección.
export default async function remove(id, dao, onChange) {
  const deleted = await dao.delete(id);
  if (!deleted) throw new AppError("Recurso inexistente", 404);
  await onChange?.(id);
  return deleted;
}
