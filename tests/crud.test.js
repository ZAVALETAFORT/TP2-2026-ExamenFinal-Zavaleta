import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import Item from "../models/Item.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

// Datos de prueba del recurso.
const data = { name: "B", value: 10, limit: 50 };

test("CRUD genérico y filtros", async () => {
  const dao = new MemoryDao();
  const item = await create(data, dao, Item);
  await create({ id: "ABC12345", name: "A", value: 2 }, dao, Item);
  await assert.rejects(() => create({ id: item.id, name: "Duplicado" }, dao, Item), { statusCode: 409 });

  assert.deepEqual(await getById(item.id, dao), item);
  assert.deepEqual(await getAll(dao, { name: "b", value: 10 }, ["name"]), [item]);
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

test("DAO configurable y escritura conjunta", async () => {
  const initial = [{ code: "A", value: 2, active: false }, { code: "B", value: 5, active: true }];
  const dao = new MemoryDao("code", initial);
  initial[0].value = 99;
  const item = await dao.getById("A");
  item.value = 99;
  (await dao.getAll())[0].value = 99;
  assert.equal((await dao.getById("A")).value, 2);
  assert.equal((await getAll(dao, { active: false })).length, 1);
  assert.deepEqual(await new MemoryDao("code").getAll(), []);
  await assert.rejects(() => dao.save({ value: 1 }));
  assert.throws(() => new MemoryDao("code", [{ code: "A" }, { code: "A" }]));

  await dao.save({ code: "A", value: 3, active: false });
  assert.equal((await dao.getAll()).length, 2);
  await dao.replaceMany([{ code: "A", value: 1 }, { code: "B", value: 7 }]);
  await assert.rejects(() => dao.replaceMany([{ code: "A", value: 9 }, { code: "X", value: 0 }]));
  assert.deepEqual((await dao.getAll()).map((i) => i.value), [1, 7]);

  const other = new MemoryDao("code", [
    { code: "A", description: "Alpha", active: false, value: 0 },
    { code: "B", description: "Beta", active: true, value: 1 },
  ]);
  assert.equal((await getAll(other, { description: "ALP" }, ["description"])).length, 1);
  assert.deepEqual(await getAll(other, { description: "ALP" }), []);
  assert.equal((await getAll(other, { active: false, value: 0 })).length, 1);
  assert.deepEqual(await getAll(other, { sort: "value", page: 1, limit: 1 }, [], "records"), {
    page: 1, limit: 1, total: 2, records: [{ code: "A", description: "Alpha", active: false, value: 0 }],
  });
  await assert.rejects(() => dao.replaceMany([{ code: "A", value: 3 }, { code: "A", value: 4 }]));
  assert.deepEqual((await dao.getAll()).map((i) => i.value), [1, 7]);

  const numeric = new MemoryDao("id", [{ id: 1 }, { id: 3 }]);
  assert.equal((await numeric.save({ name: "Nuevo" })).id, 2);
  assert.equal((await numeric.save({ name: "Otro" })).id, 4);
});

test("CRUD con modelo y clave externos", async () => {
  class Record {
    constructor(data) {
      Object.assign(this, data);
    }
  }
  const dao = new MemoryDao("code");
  const data = { code: "A", description: "Registro", active: true };
  assert.deepEqual(await create(data, dao, Record), data);
  await assert.rejects(() => create(data, dao, Record), { statusCode: 409 });
  assert.deepEqual(await getById("A", dao), data);
  assert.equal((await update("A", { active: false }, dao)).active, false);
  assert.equal(await remove("A", dao), true);
  assert.deepEqual(await getAll(dao), []);
});
