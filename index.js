import express from "express";
import { PORT } from "./config/config.js";
import buildContainer from "./container/container.js";
import errorHandler from "./middlewares/errorHandler.js";

// Orden: JSON, rutas, respuesta 404 y manejador de errores.
const app = express();
app.use(express.json());
app.use(buildContainer());
app.use((req, res) => res.status(404).json({ errorMsg: "Ruta inexistente" }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
