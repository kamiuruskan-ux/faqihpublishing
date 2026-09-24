import os

with open('src/components/WorkflowSection.tsx', 'r') as f:
    content = f.read()

content = content.replace("LANGKAH {steps[activeStep].number} DARI 11", "LANGKAH {steps[activeStep]?.number} DARI {steps.length}")
content = content.replace("{steps[activeStep].icon}", "{steps[activeStep]?.icon}")
content = content.replace("{steps[activeStep].title}", "{steps[activeStep]?.title}")
content = content.replace("Penanggung Jawab: {steps[activeStep].role}", "Penanggung Jawab: {steps[activeStep]?.role}")
content = content.replace("{steps[activeStep].desc}", "{steps[activeStep]?.desc}")


with open('src/components/WorkflowSection.tsx', 'w') as f:
    f.write(content)
