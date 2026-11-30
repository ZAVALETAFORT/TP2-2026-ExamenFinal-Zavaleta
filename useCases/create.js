import AppError from "../errors/AppError.js";

export default async function create(data, dao, Model, onChange) {
  const item = new Model(data);
  const id = item[dao.key];
  if (id != null && await dao.getById(id)) {
    throw new AppError("Recurso ya existente", 409);
  }

  const saved = await dao.save(item);
  await onChange?.(saved[dao.key]);
  return saved;
}
