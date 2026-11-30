import AppError from "../errors/AppError.js";

// Actualiza por clave y ejecuta la acción asociada si existe.
export default async function update(id, changes, dao, onChange) {
  const record = await dao.update(id, changes);
  if (!record) throw new AppError("Recurso inexistente", 404);
  await onChange?.(id);
  return record;
}
