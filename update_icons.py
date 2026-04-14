import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Match all lucide-react imports from the beginning of the file
import_match = re.search(r'import\s+\{([^}]+)\}\s+from\s+[\""\']lucide-react[\""\']', content)
if import_match:
    raw_icons = import_match.group(1).split(',')
    icons = [i.strip() for i in raw_icons if i.strip()]
    
    # Simple regex replacing any <Icon ...> lacking strokeWidth
    for icon in icons:
        # Match <Icon ...> or <Icon> that doesn't currently contain strokeWidth
        # We use a negative lookahead
        pattern = r'(<' + icon + r'\b(?![^>]*\bstrokeWidth=)[^>]*?)(/?>)'
        content = re.sub(pattern, r'\1 strokeWidth={1.5}\2', content)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
