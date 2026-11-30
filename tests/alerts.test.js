import test from "node:test";
import assert from "node:assert/strict";
import MemoryDao from "../dao/MemoryDao.js";
import Item from "../models/Item.js";
import syncAlert from "../alerts/syncAlert.js";
import create from "../useCases/create.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";

const data = { name: "A", value: 40, limit: 35 };

// La alerta se guarda antes de notificar y se retira al normalizar o borrar.
test("Alertas activas y fallo de notificación", async () => {
  const dao = new MemoryDao();
  const alerts = new MemoryDao();
  const messages = [];
  const notifier = {
    async notify(message) {
      assert.equal((await alerts.getAll()).length, 1);
      messages.push(message);
      if (messages.length === 2) throw new Error("Fallo simulado");
    },
  };
  const onChange = (id) => syncAlert(id, dao, alerts, notifier);

  const item = await create(data, dao, Item, onChange);
  assert.equal((await alerts.getById(item.id)).alert, "Límite superado");
  await update(item.id, { value: 41 }, dao, onChange);
  assert.equal((await alerts.getById(item.id)).value, 41);
  await update(item.id, { value: 35 }, dao, onChange);
  assert.deepEqual(await alerts.getAll(), []);
  await update(item.id, { value: 36 }, dao, onChange);
  await remove(item.id, dao, onChange);
  assert.deepEqual(await alerts.getAll(), []);
  assert.equal(messages.length, 3);
});
