import AppError from "../errors/AppError.js";

// La regla de existencia pertenece al caso de uso, no al controlador.
export default async function getById(id, dao) {
  const item = await dao.getById(id);
  if (!item) throw new AppError("Recurso inexistente", 404);
  return item;
}
