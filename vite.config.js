import { defineConfig, loadEnv } from "vite";
import tailwindcss from "@tailwindcss/vite";
import chatHandler from "./api/chat.js";

function localChatApi() {
  return {
    name: "local-chat-api",
    configureServer(server) {
      server.middlewares.use("/api/chat", async (request, response) => {
        if (request.method !== "POST") {
          response.setHeader("Allow", "POST");
          response.statusCode = 405;
          response.end(JSON.stringify({ error: "Method not allowed." }));
          return;
        }

        const chunks = [];
        let size = 0;
        for await (const chunk of request) {
          size += chunk.length;
          if (size > 8192) {
            response.statusCode = 413;
            response.end(JSON.stringify({ error: "Request body is too large." }));
            return;
          }
          chunks.push(chunk);
        }

        let body;
        try {
          body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
        } catch {
          response.statusCode = 400;
          response.end(JSON.stringify({ error: "Invalid JSON request body." }));
          return;
        }

        try {
          await chatHandler(
            { method: request.method, body },
            {
              setHeader: (name, value) => response.setHeader(name, value),
              status(code) {
                response.statusCode = code;
                return this;
              },
              json(payload) {
                response.setHeader("Content-Type", "application/json");
                response.end(JSON.stringify(payload));
                return this;
              },
            },
          );
        } catch (error) {
          console.error("Could not process local chat request:", error);
          response.statusCode = 500;
          response.setHeader("Content-Type", "application/json");
          response.end(JSON.stringify({ error: "Could not process the chat request." }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  for (const key of ["GROQ_API_KEY", "GROQ_MODEL"]) {
    if (env[key]) process.env[key] = env[key];
  }

  return {
    plugins: [tailwindcss(), localChatApi()],
  };
})
