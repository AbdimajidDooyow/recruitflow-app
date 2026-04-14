import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

# Make all lucide-react icons use strokeWidth={1.25}
content = re.sub(
    r'(<(?:Briefcase|FileText|MessageSquare|Send|Loader2|Sparkles|Copy|Check|RotateCcw|Info|History|ChevronLeft|ChevronRight)\b[^{>]*?(?:size=\{[^}]*\}\s*)?)(/?>)',
    lambda m: m.group(1) + ' strokeWidth={1.25} ' + m.group(2) if 'strokeWidth' not in m.group(1) else m.group(0),
    content
)

content = content.replace(
    'aside className={\ shrink-0}',
    'aside className={\ shrink-0 transition-[width,opacity] duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]}'
)

content = content.replace(
    'hover:border-gray-200 hover:bg-gray-50',
    'hover:border-slate-300 hover:bg-slate-50 hover:shadow-sm transition-all duration-200'
)

content = content.replace(
    '<p className=\"truncate text-sm font-medium text-gray-900\">{entry.title}</p>',
    '<p className=\"truncate text-[13px] font-medium text-slate-800 tracking-tight\">{entry.title}</p>'
)

content = content.replace(
    '<h1 className=\"text-xl font-semibold tracking-tight truncate\">RecruitFlow</h1>',
    '<h1 className=\"text-[15px] font-medium tracking-tight text-slate-800 truncate\">RecruitFlow</h1>'
)

# Smooth card appearance
content = content.replace(
    '<Card className=\"h-full border-gray-200 shadow-sm overflow-hidden bg-white/90 backdrop-blur-sm\">',
    '<Card className=\"h-full border-slate-200 shadow-sm overflow-hidden bg-white/95 backdrop-blur-md transition-all duration-300\">'
)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
