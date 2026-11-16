const http = require("http");

const port = Number(process.env.PORT || 18090);
function url(path) {
  return "http://127.0.0.1:" + prot + path;
}
console.log("checking", url("/health"));
