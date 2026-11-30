import AppError from "../errors/AppError.js";

// Construye el modelo, comprueba la clave y persiste el recurso.
export default async function create(data, dao, Model, onChange) {
  const record = new Model(data);
  const id = record[dao.key];
  if (id != null && await dao.getById(id)) {
    throw new AppError("Recurso ya existente", 409);
  }

  const saved = await dao.save(record);
  // Ejecuta la acción asociada después de guardar, si fue inyectada.
  await onChange?.(saved[dao.key]);
  return saved;
}
