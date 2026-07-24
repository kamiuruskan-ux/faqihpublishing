import re
with open('server.ts', 'r') as f:
    content = f.read()

content = content.replace(
    'app.get("/api/health"',
    'app.post("/api/log-error", (req, res) => {\n  console.log("CLIENT ERROR:", req.body);\n  res.json({ ok: true });\n});\n\napp.get("/api/health"'
)
with open('server.ts', 'w') as f:
    f.write(content)
