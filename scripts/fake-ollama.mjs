// Test helper: a tiny stand-in for Ollama on port 11434 (used to test the live path without a real model).
import http from "node:http";
http.createServer((req, res) => {
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", () => {
    res.setHeader("content-type", "application/json");
    if (req.url === "/api/tags") return res.end(JSON.stringify({ models: [{ name: "4real-japan:latest" }, { name: "qwen2.5:3b" }] }));
    if (req.url === "/api/chat") {
      const j = JSON.parse(body || "{}");
      const content = j.format === "json" ? JSON.stringify({ katakana: "アルハルビー ヌーラ アブドゥッラー" }) : "FAKE-LIVE: polite no; share rent history. 「何が必要ですか？」";
      return res.end(JSON.stringify({ message: { role: "assistant", content } }));
    }
    res.statusCode = 404; res.end("{}");
  });
}).listen(11434, () => console.log("fake ollama on 11434"));
