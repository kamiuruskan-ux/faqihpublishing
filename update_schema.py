import os

with open('src/db/schema.ts', 'r') as f:
    content = f.read()

new_fields = """
  logoUrl: text('logo_url'),
  faviconUrl: text('favicon_url'),
  workflowTitle: text('workflow_title'),
  workflowDescription: text('workflow_description'),
  workflowSteps: jsonb('workflow_steps').default([]),
"""

if "logoUrl: text('logo_url')" not in content:
    content = content.replace("enablePRDMenu: boolean('enable_prd_menu').default(false),", new_fields + "  enablePRDMenu: boolean('enable_prd_menu').default(false),")
    with open('src/db/schema.ts', 'w') as f:
        f.write(content)
