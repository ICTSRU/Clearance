#!/usr/bin/env python3
"""Version & release helper — منصة إخلاء الطرف (ICTSRU/Clearance)

  python scripts/release.py current                 -> prints current version (from apps-script/Code.gs)
  python scripts/release.py bump [--notes-file F]   -> next version (x.9 -> (x+1).0), updates every version mark + CHANGELOG
  python scripts/release.py ensure-changelog [--notes-file F]  -> adds a CHANGELOG entry for the current version if missing
  python scripts/release.py notes VERSION           -> prints the CHANGELOG section of VERSION
  python scripts/release.py package                 -> dist/EmployeeClearance_vX.Y.zip containing folder vX.Y/
"""
import datetime, os, re, sys, zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CODE = os.path.join(ROOT, 'apps-script', 'Code.gs')
CHANGELOG = os.path.join(ROOT, 'CHANGELOG.md')
HEADER = '# CHANGELOG — منصة إخلاء الطرف (Employee Clearance Platform)\n\n'
# file -> (regex, replacement template)
MARKS = {
    'apps-script/Code.gs': (r"const APP_VERSION = '\d+\.\d';", "const APP_VERSION = '{v}';"),
    'index.html': (r'<span class="badge">v\d+\.\d</span>', '<span class="badge">v{v}</span>'),
    'README.md': (r'· v\d+\.\d', '· v{v}'),
    'SETUP.md': (r'خطوات التشغيل — v\d+\.\d', 'خطوات التشغيل — v{v}'),
}


def rd(p): return open(os.path.join(ROOT, p), encoding='utf-8').read()
def wr(p, s): open(os.path.join(ROOT, p), 'w', encoding='utf-8').write(s)


def current():
    m = re.search(r"const APP_VERSION = '(\d+)\.(\d)';", rd('apps-script/Code.gs'))
    if not m: sys.exit('APP_VERSION not found')
    return m.group(1) + '.' + m.group(2)


def nxt(v):
    a, b = map(int, v.split('.'))
    return f'{a + 1}.0' if b == 9 else f'{a}.{b + 1}'


def read_notes(argv):
    if '--notes-file' in argv:
        f = argv[argv.index('--notes-file') + 1]
        if os.path.exists(f):
            lines = [l.strip() for l in open(f, encoding='utf-8') if l.strip()]
            return [l if l.startswith('-') else '- ' + l for l in lines]
    return []


def add_changelog(v, notes):
    s = rd('CHANGELOG.md')
    if re.search(r'^## v' + re.escape(v) + r'\b', s, re.M): return False
    entry = f'## v{v} — {datetime.date.today().isoformat()}\n' + '\n'.join(notes or ['- تحديث تلقائي.']) + '\n\n'
    s = s.replace(HEADER, HEADER + entry, 1) if HEADER in s else HEADER + entry + s
    wr('CHANGELOG.md', s)
    return True


def bump(argv):
    old = current(); new = nxt(old)
    for p, (rx, tpl) in MARKS.items():
        if os.path.exists(os.path.join(ROOT, p)):
            wr(p, re.sub(rx, tpl.format(v=new), rd(p)))
    add_changelog(new, read_notes(argv))
    print(new)


def notes(v):
    s = rd('CHANGELOG.md')
    m = re.search(r'^## v' + re.escape(v) + r'\b.*?$(.*?)(?=^## v|\Z)', s, re.M | re.S)
    print((m.group(1).strip() if m else '') or f'Release v{v}')


def package():
    v = current(); out = os.path.join(ROOT, 'dist'); os.makedirs(out, exist_ok=True)
    zp = os.path.join(out, f'EmployeeClearance_v{v}.zip')
    with zipfile.ZipFile(zp, 'w', zipfile.ZIP_DEFLATED) as z:
        for base, dirs, files in os.walk(ROOT):
            dirs[:] = [d for d in dirs if d not in ('.git', 'dist', 'node_modules')]
            for f in files:
                if f in ('.clasp.json', '.clasprc.json'): continue
                full = os.path.join(base, f)
                z.write(full, os.path.join(f'v{v}', os.path.relpath(full, ROOT)))
    print(zp)


if __name__ == '__main__':
    a = sys.argv[1:] or ['current']
    if a[0] == 'current': print(current())
    elif a[0] == 'bump': bump(a)
    elif a[0] == 'ensure-changelog': print('added' if add_changelog(current(), read_notes(a)) else 'exists')
    elif a[0] == 'notes': notes(a[1])
    elif a[0] == 'package': package()
    else: sys.exit(__doc__)
