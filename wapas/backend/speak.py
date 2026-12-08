"""Read the next step aloud with Amazon Polly (Hindi/English voice).

Off unless SPEAK_ENABLED=1. Short text only, capped per day; the browser falls back
to its own speech when this is off or fails. Nothing is stored.
"""
from __future__ import annotations

import base64
import os
from typing import Any, Callable

MAX_TEXT = 400
# Kajal (neural) speaks Hindi and Indian English; Aditi (standard) is the fallback voice.
VOICES = {"hi": ("Kajal", "hi-IN"), "en": ("Kajal", "en-IN")}


def enabled() -> bool:
    return os.environ.get("SPEAK_ENABLED") == "1"


def _synthesize(text: str, voice: str, lang: str, engine: str, *, region: str) -> bytes:
    import boto3

    polly = boto3.client("polly", region_name=region)
    out = polly.synthesize_speech(Text=text, OutputFormat="mp3", VoiceId=voice, LanguageCode=lang, Engine=engine)
    return out["AudioStream"].read()


def speak(text: str, lang: str = "en", *, call: Callable[..., bytes] | None = None,
          region: str = "ap-south-1") -> dict[str, Any]:
    text = " ".join(str(text or "").split())[:MAX_TEXT]
    if not text:
        return {"source": "browser"}
    voice, code = VOICES.get(lang if lang in VOICES else "en")
    synth = call or _synthesize
    for v, engine in ((voice, "neural"), ("Aditi", "standard")):
        try:
            audio = synth(text, v, code, engine, region=region)
            if audio:
                return {"source": "polly", "voice": v, "audio": base64.b64encode(audio).decode()}
        except Exception:  # voice/engine not available here, throttled, denied
            continue
    return {"source": "browser"}
