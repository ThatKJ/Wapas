"""Stage only the explicitly approved public frontend assets into backend/public.

Run before `sam build`. The generated directory is gitignored and is the only
frontend content included in the Lambda deployment package.
"""
from __future__ import annotations

import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(ROOT))

from backend.public_assets import stage  # noqa: E402

if __name__ == "__main__":
    manifest = stage(ROOT / "web", ROOT / "backend" / "public")
    print(f"staged {len(manifest)} public assets into backend/public")
