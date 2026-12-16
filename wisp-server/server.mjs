import http from "node:http";
import { server as wisp } from "@mercuryworkshop/wisp-js/server";
const srv = http.createServer((_, res) => res.end("wisp ok"));
srv.on("upgrade", (req, socket, head) => wisp.routeRequest(req, socket, head));
srv.listen(process.env.PORT || 8080, () => console.log("WISP on :" + (process.env.PORT || 8080)));
