import AppError from "../errors/AppError.js";

export default async function create(data, dao, Model, onChange) {
  const record = new Model(data);
  const id = record[dao.key];
  if (id != null && await dao.getById(id)) {
    throw new AppError("Recurso ya existente", 409);
  }

  const saved = await dao.save(record);
  await onChange?.(saved[dao.key]);
  return saved;
}
