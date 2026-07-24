import re
with open('server.ts', 'r') as f:
    content = f.read()

content = content.replace(
    'console.log("CLIENT ERROR:", req.body);',
    'require("fs").appendFileSync("client_errors.log", JSON.stringify(req.body) + "\\n");'
)
with open('server.ts', 'w') as f:
    f.write(content)
