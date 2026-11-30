import AppError from "../errors/AppError.js";

// Aquí se agregan las reglas de negocio antes de modificar el recurso.
export default async function update(id, changes, dao, onChange) {
  const item = await dao.update(id, changes);
  if (!item) throw new AppError("Recurso inexistente", 404);
  await onChange?.(id);
  return item;
}
