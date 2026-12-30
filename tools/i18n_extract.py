#!/usr/bin/env python3
"""List Arabic UI strings in the platform sources that the AR→EN dictionary does not cover yet.
Usage: python3 tools/i18n_extract.py [--all]  → prints JSON {arabic: ""} of missing strings."""
import re, json, sys, pathlib
R = pathlib.Path(__file__).resolve().parent.parent
FILES = ['apps-script/' + f for f in ['Index.html', 'Help.html', 'Common.html', 'Sign.html', 'MySig.html', 'HowTo.html', 'Denied.html', 'Code.gs']] + ['index.html']
AR = re.compile(r'[\u0600-\u06FF]')
def js_literals(code):
    """String literals of JS / Apps Script code (comments skipped; template ${…} parts dropped)."""
    out, i, n = [], 0, len(code)
    while i < n:
        c = code[i]
        if code.startswith('//', i): i = code.find('\n', i); i = n if i < 0 else i; continue
        if code.startswith('/*', i): j = code.find('*/', i + 2); i = n if j < 0 else j + 2; continue
        if c in '\'"`':
            j, buf = i + 1, []
            while j < n and code[j] != c:
                if code[j] == '\\' and j + 1 < n: buf.append(code[j:j + 2]); j += 2; continue
                if c != '`' and code[j] == '\n': break
                if c == '`' and code.startswith('${', j):
                    d, k = 1, j + 2
                    while k < n and d: d += {'{': 1, '}': -1}.get(code[k], 0); k += 1
                    buf.append('\x00'); j = k; continue
                buf.append(code[j]); j += 1
            out.append(''.join(buf)); i = j + 1; continue
        i += 1
    return out
ATTR_RX = re.compile(r'(?:placeholder|title|aria-label|alt|label|data-tip)="([^"]*)"')
def pieces(s):
    s = s.replace("\\'", "'").replace('\\"', '"').replace('\\n', '\n')
    found = [m.group(1) for m in ATTR_RX.finditer(s)]
    for part in re.split(r'<[^>]*>|\x00|\n', s):
        if '>' in part: part = part.rsplit('>', 1)[1]          # tail of a tag opened in an earlier literal
        if '<' in part: part = part.split('<', 1)[0]           # head of a tag closed in a later literal
        found.append(part)
    for part in found:
        part = re.sub(r'\s+', ' ', part).strip()
        if AR.search(part) and len(part) < 400 and not re.search(r'[a-z-]+="', part): yield part
def segments(text, is_html):
    out = set()
    if is_html:
        scripts = re.findall(r'<script[^>]*>(.*?)</script>', text, flags=re.S)
        markup = re.sub(r'<script[^>]*>.*?</script>|<style[^>]*>.*?</style>|<\?!?=.*?\?>', ' ', text, flags=re.S)
        for t in re.findall(r'>([^<>]+)<', markup): out |= set(pieces(t))
        for t in re.findall(r'(?:placeholder|title|aria-label|alt|label)="([^"]*)"', markup): out |= set(pieces(t))
        code = '\n'.join(scripts)
    else: code = text
    for lit in js_literals(code): out |= set(pieces(lit))
    return out
seen = set()
for f in FILES:
    t = (R / f).read_text(encoding='utf-8')
    if f.endswith('Code.gs'):  # skip the HR03P document builder (rendered inside the untranslated iframe / PDF) and e-mail bodies
        for fn in ['docHtml_', 'finalize_', 'sendSignRequest_', 'sendReminders', 'mailWrap_', 'notifyHold_', 'notifyAccess_']:
            t = re.sub(r'function ' + fn + r'\([^)]*\) \{.*?\n\}\n', '', t, flags=re.S)
        t = re.sub(r"audit_\([^;]*\);", '', t)  # audit-log details are stored, not shown as UI chrome
        t = re.sub(r"(sendMail_|GmailApp\.sendEmail|MailApp\.sendEmail)\([^;]*\);", '', t)
    seen |= segments(t, f.endswith('.html'))
d = json.loads((R / 'tools/i18n/ar-en.json').read_text(encoding='utf-8')) if (R / 'tools/i18n/ar-en.json').exists() else {}
miss = sorted(s for s in seen if s not in d) if '--all' not in sys.argv else sorted(seen)
print(json.dumps({s: '' for s in miss}, ensure_ascii=False, indent=0))
sys.stderr.write(f'{len(seen)} strings, {len(miss)} missing\n')
