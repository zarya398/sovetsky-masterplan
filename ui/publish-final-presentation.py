"""Install the authorized 24-slide masterplan PDF and its viewer entry."""
import hashlib
import json
from pathlib import Path

root = Path(__file__).resolve().parents[1]
pres = root / "presentations"
entry = json.loads((pres / "final-manifest.json").read_text(encoding="utf-8"))
pdf = root / entry["pdf"]
expected_hash = "5ff5e67acacdcadd3f87e3f9cf39591ba4645ff003c339710a6b28e114845b70"
parts = sorted((pres / "final-parts").glob("*.part"))
if parts:
    assert len(parts) == 3, "Incomplete presentation transfer"
    data = b"".join(p.read_bytes() for p in parts)
    assert hashlib.sha256(data).hexdigest() == expected_hash
    pdf.write_bytes(data)
assert hashlib.sha256(pdf.read_bytes()).hexdigest() == expected_hash
assert len(entry["slides"]) == 24
assert all((root / p).is_file() for p in entry["slides"])

index = root / "index.html"
source = index.read_text(encoding="utf-8")
marker = "const PRESENTATION_DECKS="
assert source.count(marker) == 1
start = source.index(marker) + len(marker)
old, end = json.JSONDecoder().raw_decode(source[start:])
found = [d for d in old if d["pdf"] == entry["pdf"]]
if not found:
    assert source[start] == "["
    new = source[:start+1] + json.dumps(entry, ensure_ascii=False, separators=(",", ":")) + "," + source[start+1:]
    decks, _ = json.JSONDecoder().raw_decode(new[start:])
    assert decks == [entry] + old
    index.write_text(new, encoding="utf-8")
else:
    assert found == [entry] and old[0] == entry
for p in parts:
    p.unlink()
print(f"Verified {len(entry['slides'])} slides; PDF SHA-256 {expected_hash}.")
