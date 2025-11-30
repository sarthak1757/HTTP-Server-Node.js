const http = require("http");
const router = require("./router");
const { logRequest, sendResponse, enableCORS, serveStatic } = require("./utils");


const server = http.createServer((req, res) => {
  logRequest(req);         
  enableCORS(res);    
  
  if (req.method === "OPTIONS") {
    return sendResponse(res, 200, "OK", "text/plain");
  }
  
  if (req.url.startsWith("/static")) {
    return serveStatic(req, res);
  }
  
  router.handle(req, res);
});

const PORT = 8080;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});