const { parseJSONBody, sendJSON, sendText } = require("./utils");
const dataStore = require("./dataStore");
const url = require("url");

module.exports = {
  async handle(req, res) {
    const parsed = url.parse(req.url, true);
    const path = parsed.pathname;
    const query = parsed.query;

    if (req.method === "GET" && path === "/") {
      return sendText(res, 200, "Welcome to Custom HTTP Server");
    }

    if (req.method === "GET" && path === "/echo") {
      return sendText(res, 200, query.message || "");
    }

    if (req.method === "POST" && path === "/data") {
      const body = await parseJSONBody(req, res);
      if (!body) return;

      const id = dataStore.add(body);
      return sendJSON(res, 200, { success: true, id });
    }

    if (req.method === "GET" && path === "/data") {
      return sendJSON(res, 200, dataStore.getAll());
    }

    if (req.method === "GET" && path.startsWith("/data/")) {
      const id = path.split("/")[2];
      const item = dataStore.get(id);

      if (!item) return sendText(res, 404, "Item not found");

      return sendJSON(res, 200, item);
    }

    return sendText(res, 404, "404 Not Found");
  }
};