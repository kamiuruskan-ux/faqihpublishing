with open('src/main.tsx', 'r') as f:
    content = f.read()

# Replace the previous error listener
import re
content = re.sub(r'window\.addEventListener\("error",.*?\}\);', '', content, flags=re.DOTALL)

new_listener = """
window.addEventListener("error", (e) => {
  fetch("/api/log-error", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: e.message,
      stack: e.error ? e.error.stack : null
    })
  });
});
window.addEventListener("unhandledrejection", (e) => {
  fetch("/api/log-error", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      message: "Unhandled Promise Rejection",
      reason: e.reason ? e.reason.toString() : null,
      stack: e.reason && e.reason.stack ? e.reason.stack : null
    })
  });
});
"""

with open('src/main.tsx', 'w') as f:
    f.write(new_listener + '\n' + content)
