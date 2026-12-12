"""Writes _headers (Cloudflare static assets) with a Content Security Policy that allows only this site's own
inline scripts, by hash. Run again after changing any inline <script>:  python worker/make-headers.py"""
import base64, glob, hashlib, os, re

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
hashes = set()
for p in glob.glob(os.path.join(ROOT, '*.html')) + glob.glob(os.path.join(ROOT, '*', 'index.html')):
    if 'node_modules' in p:
        continue
    s = open(p, encoding='utf-8').read()
    for attrs, body in re.findall(r'<script([^>]*)>(.*?)</script>', s, re.S):
        if 'src=' in attrs or not body.strip():
            continue
        t = re.search(r'type="([^"]+)"', attrs)
        if t and t.group(1) not in ('module', 'importmap', 'text/javascript'):
            continue  # JSON data blocks never run
        hashes.add("'sha256-" + base64.b64encode(hashlib.sha256(body.encode('utf-8')).digest()).decode() + "'")

csp = '; '.join([
    "default-src 'self'",
    "script-src 'self' " + ' '.join(sorted(hashes)) + " https://challenges.cloudflare.com",
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    "media-src 'self'",
    "connect-src 'self' https://challenges.cloudflare.com",
    "frame-src https://challenges.cloudflare.com https://www.youtube-nocookie.com",
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    "upgrade-insecure-requests",
])

out = f"""# Security headers for every page (Cloudflare reads this file). Made by worker/make-headers.py; do not edit by hand.
/*
  Content-Security-Policy: {csp}
  Strict-Transport-Security: max-age=31536000; includeSubDomains
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=(), usb=(), interest-cohort=()
  Cross-Origin-Opener-Policy: same-origin
  X-Frame-Options: DENY

/admin/*
  Cache-Control: no-store
  X-Robots-Tag: noindex, nofollow

/assets/*
  Cache-Control: public, max-age=604800
"""
open(os.path.join(ROOT, '_headers'), 'w', encoding='utf-8', newline='\n').write(out)
print(len(hashes), 'inline script hashes')
