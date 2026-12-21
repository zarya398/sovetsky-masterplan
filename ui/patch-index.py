from pathlib import Path
import re
path = Path('index.html')
text = path.read_bytes()
script = Path('ui/typography.js').read_bytes()
marker = b'</body></html>'
assert text.count(marker) == 1
new = b'<script id="sovetsky-typography">\n' + script + b'</script>'
old = rb'<script id="sovetsky-typography">.*?</script>'
if re.search(old, text, flags=re.S):
    text = re.sub(old, lambda _: new, text, count=1, flags=re.S)
else:
    text = text.replace(marker, new + marker)
text = text.replace(b'let sx=(W-len)/2,sy=H-18;', b"const keyPanel=[...document.querySelectorAll('#map > .mapLegendPanel')].find(el=>el.offsetWidth);let sx=keyPanel?keyPanel.offsetLeft+(keyPanel.offsetWidth-len)/2:(W-len)/2,sy=keyPanel?Math.max(20,keyPanel.offsetTop-8):H-18;")
# Insert boot gate before the large CSS/data payload, replacing prior copies.
text = re.sub(rb'<style id="sovetsky-startup-css">.*?</style>\s*<script id="sovetsky-startup-js">.*?</script>\s*', b'', text, count=1, flags=re.S)
text = re.sub(rb'<div id="sovetsky-startup" role="status".*?</div>\s*(?=<header>)', b'', text, count=1, flags=re.S)
head = Path('ui/startup.html').read_bytes().strip()
body = Path('ui/startup-body.html').read_bytes().strip()
assert text.count(b'</title>') == text.count(b'<body>') == 1
text = text.replace(b'</title>', b'</title>' + head, 1)
text = text.replace(b'<body>', b'<body>' + body, 1)
path.write_bytes(text)
