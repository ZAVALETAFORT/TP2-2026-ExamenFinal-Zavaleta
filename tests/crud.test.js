import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import Item from "../models/Item.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

const data = { name: "B", value: 10, limit: 50 };

// CRUD, validación de existencia, duplicados y consultas.
test("CRUD genérico y filtros", async () => {
  const dao = new MemoryDao();
  const item = await create(data, dao, Item);
  await create({ id: "ABC12345", name: "A", value: 2 }, dao, Item);
  await assert.rejects(() => create({ id: item.id, name: "Duplicado" }, dao, Item), { statusCode: 409 });

  assert.deepEqual(await getById(item.id, dao), item);
  assert.deepEqual(await getAll(dao, { name: "b", value: 10 }), [item]);
  assert.deepEqual((await getAll(dao, { sort: "value" })).map((i) => i.value), [2, 10]);
  assert.deepEqual(await getAll(dao, { sort: "-value", page: 2, limit: 1 }), {
    page: 2, limit: 1, total: 2, items: [{ id: "ABC12345", name: "A", value: 2 }],
  });
  assert.equal((await update(item.id, { value: 20, id: 999 }, dao)).id, item.id);
  assert.equal((await getById(item.id, dao)).value, 20);
  assert.equal(await remove(item.id, dao), true);

  await assert.rejects(() => getById(item.id, dao), { statusCode: 404 });
  await assert.rejects(() => update(item.id, {}, dao), { statusCode: 404 });
  await assert.rejects(() => remove(item.id, dao), { statusCode: 404 });
});

// Claves externas, precarga, independencia, copias y escritura conjunta.
test("DAO configurable y escritura conjunta", async () => {
  const initial = [{ sku: "A", stock: 2, active: false }, { sku: "B", stock: 5, active: true }];
  const dao = new MemoryDao("sku", initial);
  initial[0].stock = 99;
  const item = await dao.getById("A");
  item.stock = 99;
  (await dao.getAll())[0].stock = 99;
  assert.equal((await dao.getById("A")).stock, 2);
  assert.equal((await getAll(dao, { active: false })).length, 1);
  assert.deepEqual(await new MemoryDao("sku").getAll(), []);
  await assert.rejects(() => dao.save({ stock: 1 }));
  assert.throws(() => new MemoryDao("sku", [{ sku: "A" }, { sku: "A" }]));

  await dao.save({ sku: "A", stock: 3, active: false });
  assert.equal((await dao.getAll()).length, 2);
  await dao.replaceMany([{ sku: "A", stock: 1 }, { sku: "B", stock: 7 }]);
  await assert.rejects(() => dao.replaceMany([{ sku: "A", stock: 9 }, { sku: "X", stock: 0 }]));
  assert.deepEqual((await dao.getAll()).map((i) => i.stock), [1, 7]);

  const numeric = new MemoryDao("id", [{ id: 1 }, { id: 3 }]);
  assert.equal((await numeric.save({ name: "Nuevo" })).id, 2);
  assert.equal((await numeric.save({ name: "Otro" })).id, 4);
});
