const http = require("http");
const PORT = 18080;
http.createServer((req, res) => res.end("ok"))
  .listen(PORT, "127.0.0.1", () => console.log("dashboard on", PORT));
