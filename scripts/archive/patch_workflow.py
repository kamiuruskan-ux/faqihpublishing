import os

with open('src/components/WorkflowSection.tsx', 'r') as f:
    content = f.read()

content = content.replace('const steps = siteCMS.workflowSteps ? siteCMS.workflowSteps.map', 'const steps = (siteCMS.workflowSteps && siteCMS.workflowSteps.length > 0) ? siteCMS.workflowSteps.map')

with open('src/components/WorkflowSection.tsx', 'w') as f:
    f.write(content)
