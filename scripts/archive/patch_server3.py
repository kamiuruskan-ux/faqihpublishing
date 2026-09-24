import re
with open('server.ts', 'r') as f:
    content = f.read()

content = content.replace(
    'require("fs").appendFileSync("client_errors.log", JSON.stringify(req.body) + "\\n");',
    'import("fs").then(fs => fs.appendFileSync("client_errors.log", JSON.stringify(req.body) + "\\n"));'
)
with open('server.ts', 'w') as f:
    f.write(content)
