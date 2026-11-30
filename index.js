import express from "express";
import { PORT } from "./config/config.js";
import buildContainer from "./container/container.js";
import errorHandler from "./middlewares/errorHandler.js";

// Inicializa Express y registra los middlewares en orden.
const app = express();
app.use(express.json());
app.use(buildContainer());
// Las rutas no registradas devuelven 404.
app.use((req, res) => res.status(404).json({ errorMsg: "Ruta inexistente" }));
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Servidor iniciado en http://localhost:${PORT}`);
});
