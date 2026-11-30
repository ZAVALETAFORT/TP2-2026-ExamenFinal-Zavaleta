import test from "node:test";
import assert from "node:assert/strict";
import express from "express";
import { z } from "zod";
import Controller from "../controllers/Controller.js";
import createRoutes from "../routes/routes.js";
import MemoryDao from "../dao/MemoryDao.js";
import create from "../useCases/create.js";
import getAll from "../useCases/getAll.js";
import getById from "../useCases/getById.js";
import update from "../useCases/update.js";
import remove from "../useCases/remove.js";
import buildContainer from "../container/container.js";
import errorHandler from "../middlewares/errorHandler.js";

// Datos de prueba.
const resource = "/items";
const data = { name: "Ejemplo", value: 10, limit: 35 };
const changes = { value: 40 };

test("API REST: CRUD, validación, filtros y alertas", async (t) => {
  const app = express();
  app.use(express.json());
  app.use(buildContainer());

  // Segundo recurso: mismos componentes, distinta clave y método HTTP.
  class Record {
    constructor(data) {
      Object.assign(this, data);
    }
  }
  const dao = new MemoryDao("code");
  const controller = new Controller({
    create: (data) => create(data, dao, Record),
    getAll: (filters) => getAll(dao, filters),
    getById: (id) => getById(id, dao),
    update: (id, changes) => update(id, changes, dao),
    remove: (id) => remove(id, dao),
  }, dao.key);
  const schemas = {
    idSchema: z.object({ code: z.string().min(1) }),
    createSchema: z.strictObject({ code: z.string().min(1), active: z.boolean() }),
    updateSchema: z.strictObject({ active: z.boolean() }),
    querySchema: z.object({}),
  };
  app.use("/records", createRoutes(controller, schemas, { param: dao.key, updateMethod: "patch" }));
  app.use((req, res) => res.status(404).json({ errorMsg: "Ruta inexistente" }));
  app.use(errorHandler);

  // Servidor aislado para las pruebas.
  const server = await new Promise((resolve, reject) => {
    const listener = app.listen(0, "127.0.0.1", () => resolve(listener));
    listener.once("error", reject);
  });
  t.after(() => new Promise((resolve) => server.close(resolve)));

  const baseUrl = "http://127.0.0.1:" + server.address().port;
  async function request(method, path, body) {
    const response = await fetch(baseUrl + path, {
      method,
      headers: { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    return { status: response.status, data: response.status === 204 ? null : await response.json() };
  }

  const alta = await request("POST", resource, data);
  assert.equal(alta.status, 201);
  const path = resource + "/" + alta.data.id;
  assert.deepEqual((await request("GET", path)).data, alta.data);
  const lista = await request("GET", resource + "?value=10&page=1&limit=1&sort=-value");
  assert.equal(lista.status, 200);
  assert.equal(lista.data.total, 1);
  assert.deepEqual((await request("GET", resource + "?name=EJEM")).data, [alta.data]);

  const invalid = await request("POST", resource, { name: "" });
  assert.equal(invalid.status, 400);
  assert.equal(typeof invalid.data.errorMsg, "string");
  assert.equal((await request("GET", resource + "?page=0")).status, 400);
  assert.equal((await request("GET", resource + "/abc")).status, 400);

  assert.equal((await request("PUT", path, changes)).status, 200);
  assert.equal((await request("GET", "/alerts")).data.length, 1);
  assert.equal((await request("DELETE", path)).status, 204);
  assert.deepEqual((await request("GET", "/alerts")).data, []);
  assert.equal((await request("GET", path)).status, 404);
  assert.equal((await request("GET", "/no-existe")).status, 404);

  assert.equal((await request("POST", "/records", { code: "A", active: true })).status, 201);
  assert.equal((await request("POST", "/records", { code: "A", active: true })).status, 409);
  assert.equal((await request("PATCH", "/records/A", { active: false })).data.active, false);
  assert.deepEqual((await request("GET", "/records/A")).data, { code: "A", active: false });
  assert.equal((await request("DELETE", "/records/A")).status, 204);
  assert.equal((await request("GET", "/records/A")).status, 404);
});
