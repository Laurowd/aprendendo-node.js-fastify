import { fastify } from "fastify";
import ajvErrors from "ajv-errors";
import { DatabasePostgres } from "./database/database-postgres.js";

const server = fastify({
  ajv: {
    customOptions: {
      allErrors: true,
    },
    plugins: [ajvErrors],
  },
});

const database = new DatabasePostgres();

const videoBodySchema = {
  type: "object",
  required: ["title", "duration"],
  properties: {
    title: { type: "string", minLength: 3 },
    description: { type: "string" },
    duration: { type: "number", minimum: 1 },
  },
  errorMessage: {
    required: {
      title: "O título é obrigatório.",
      duration: "A duração é obrigatória.",
    },
    properties: {
      title: "O título precisa ter pelo menos 3 caracteres.",
      duration: "A duração deve ser um número maior que 0.",
    },
  },
};

const videoParamsSchema = {
  type: "object",
  properties: {
    id: {
      type: "string",
      pattern:
        "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$",
    },
  },
  errorMessage: {
    properties: {
      id: "O ID precisa ser um UUID válido.",
    },
  },
};

server.post(
  "/videos",
  {
    schema: {
      body: videoBodySchema,
    },
  },
  async (request, reply) => {
    const { title, description, duration } = request.body;

    const newVideo = await database.create({
      title,
      description,
      duration,
    });

    return reply.status(201).send(newVideo);
  },
);

server.get("/videos", async (request) => {
  const search = request.query.search;

  const videos = await database.list(search);

  return videos;
});

server.put(
  "/videos/:id",
  {
    schema: {
      body: videoBodySchema,
      params: videoParamsSchema,
    },
  },
  async (request, reply) => {
    const videoId = request.params.id;
    const { title, description, duration } = request.body;

    const updatedVideo = await database.update(videoId, {
      title,
      description,
      duration,
    });

    if (!updatedVideo) {
      return reply.status(404).send({ error: "Vídeo não encontrado!" });
    }

    return reply.send(updatedVideo);
  },
);

server.delete(
  "/videos/:id",
  {
    schema: {
      params: videoParamsSchema,
    },
  },
  async (request, reply) => {
    const videoId = request.params.id;

    const videoExists = await database.delete(videoId);

    if (!videoExists) {
      return reply.status(404).send({ error: "Vídeo não encontrado!" });
    }

    return reply.status(204).send();
  },
);

server
  .listen({
    host: "0.0.0.0",
    port: process.env.PORT ?? 3333,
  })
  .then(() => {
    console.log("HTTP Server Running!");
  })
  .catch((err) => {
    console.error("Erro ao iniciar o servidor:", err);
    process.exit(1);
  });
