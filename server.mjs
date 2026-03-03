import Fastify from "fastify";
import fastifyMiddie from "@fastify/middie";
import fastifyStatic from "@fastify/static";
import { fileURLToPath } from "node:url";
import { handler as ssrHandler } from "./dist/server/entry.mjs";

const app = Fastify({ logger: true });

// Register static file serving
await app.register(fastifyStatic, {
  root: fileURLToPath(new URL("./dist/client", import.meta.url)),
  prefix: "/",
});

// Register middie to support Express-style middleware
await app.register(fastifyMiddie);

// The ssrHandler is called for EVERY request, including static pages.
// For static pages and files, Astro creates an AbortController with a socket "close" listener,
// but since it doesn't handle the request (just calls next()), the cleanup never runs.
app.use(ssrHandler);

const PORT = process.env.PORT || 4321;
const HOST = process.env.HOST || "localhost";

app.listen({ port: PORT, host: HOST }, (err, address) => {
  if (err) {
    app.log.error(err);
    process.exit(1);
  }
  console.log(`Server listening at ${address}`);
  console.log(
    "\nTo reproduce the leak, open the index page and refresh the page multiple times.",
  );
  console.log("\nWatch for MaxListenersExceededWarning in the console output.");
});
