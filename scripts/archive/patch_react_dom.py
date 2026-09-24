import re
with open('node_modules/.vite/deps/react-dom_client.js', 'r') as f:
    content = f.read()

replacement = """
          try {
            return Component(props, secondArg);
          } catch(e) {
            if (e.message.includes('constructor')) {
              console.error('FAILED COMPONENT:', Component);
            }
            throw e;
          } finally {
"""

pattern = re.compile(r'try \{\s*return Component\(props, secondArg\);\s*\} finally \{', re.DOTALL)
content = pattern.sub(replacement, content, count=1)

with open('node_modules/.vite/deps/react-dom_client.js', 'w') as f:
    f.write(content)
