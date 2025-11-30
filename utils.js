const fs = require("fs");
const path = require("path");

function logRequest(req) {
  const log = `${Date.now()} | ${req.method} ${req.url}\n`;
  fs.appendFile("log.txt", log, () => {});
}

function enableCORS(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
}

function sendResponse(res, status, body, type = "text/plain") {
  res.statusCode = status;
  res.setHeader("Content-Type", type);
  res.setHeader("Content-Length", Buffer.byteLength(body));
  res.setHeader("Date", new Date().toUTCString());
  res.setHeader("Connection", "keep-alive");
  res.setHeader("Server", "custom-node-server");
  res.end(body);
}

function sendJSON(res, status, obj) {
  sendResponse(res, status, JSON.stringify(obj), "application/json");
}

function sendText(res, status, message) {
  sendResponse(res, status, message, "text/plain");
}

function parseJSONBody(req, res) {
  return new Promise((resolve) => {
    let body = "";

    req.on("data", (chunk) => {
      body += chunk;

      if (body.length > 1e6) {
        sendText(res, 413, "Payload too large");
        req.destroy();
      }
    });

    req.on("end", () => {
      try {
        const parsed = JSON.parse(body);
        resolve(parsed);
      } catch {
        sendText(res, 400, "Invalid JSON");
        resolve(null);
      }
    });
  });
}

function serveStatic(req, res) {
  const filePath = path.join(__dirname, "public", req.url.replace("/static/", ""));
  
  if (!fs.existsSync(filePath)) {
    return sendText(res, 404, "File Not Found");
  }

  const ext = path.extname(filePath);
  const type = ext === ".html" ? "text/html"
            : ext === ".css"  ? "text/css"
            : ext === ".js"   ? "application/javascript"
            : "text/plain";

  const content = fs.readFileSync(filePath);
  sendResponse(res, 200, content, type);
}

module.exports = {
  logRequest,
  enableCORS,
  sendResponse,
  sendJSON,
  sendText,
  parseJSONBody,
  serveStatic
};