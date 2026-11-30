import AppError from "../errors/AppError.js";

// Elimina por clave y ejecuta la acción asociada si existe.
export default async function remove(id, dao, onChange) {
  const deleted = await dao.delete(id);
  if (!deleted) throw new AppError("Recurso inexistente", 404);
  await onChange?.(id);
  return deleted;
}
