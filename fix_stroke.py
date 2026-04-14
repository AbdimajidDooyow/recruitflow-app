import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = re.sub(r'\bstrokeWidth=\{[0-9.]+\}', 'strokeWidth={1.5}', content)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
