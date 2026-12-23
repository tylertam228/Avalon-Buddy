#!/usr/bin/env python3
"""Serve the table helper and speak lines with HiuMaan. Run: python3 server.py"""
import asyncio
import json
import subprocess
import tempfile
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlparse
from urllib.request import Request, urlopen

import edge_tts

VOICE = "zh-HK-HiuMaanNeural"
ROOT = Path(__file__).resolve().parent


def webhook_url():
    env = ROOT / ".env"
    if not env.exists():
        return ""
    for line in env.read_text().splitlines():
        if line.startswith("discord_webhook="):
            return line.split("=", 1)[1].strip()
    return ""


async def synth(text):
    audio = bytearray()
    async for chunk in edge_tts.Communicate(text, VOICE).stream():
        if chunk["type"] == "audio":
            audio.extend(chunk["data"])
    return bytes(audio), "audio/mpeg"


def samantha(text):
    with tempfile.TemporaryDirectory() as tmp:
        aiff = Path(tmp) / "line.aiff"
        wav = Path(tmp) / "line.wav"
        subprocess.check_call(["say", "-v", "Samantha", "-o", str(aiff), text])
        subprocess.check_call(["afconvert", "-f", "WAVE", "-d", "LEI16", str(aiff), str(wav)])
        return wav.read_bytes(), "audio/wav"


class Handler(SimpleHTTPRequestHandler):
    def do_GET(self):
        url = urlparse(self.path)
        if url.path in ("/.env", "/.git") or url.path.startswith("/.venv"):
            self.send_error(404)
            return
        if url.path != "/speak":
            return super().do_GET()
        query = parse_qs(url.query)
        text = (query.get("text") or [""])[0].strip()
        lang = (query.get("lang") or ["zh"])[0]
        if not text:
            self.send_error(400, "missing text")
            return
        try:
            audio, mime = samantha(text) if lang == "en" else asyncio.run(synth(text))
        except Exception as err:
            self.send_error(502, str(err))
            return
        self.send_response(200)
        self.send_header("Content-Type", mime)
        self.send_header("Content-Length", str(len(audio)))
        self.end_headers()
        self.wfile.write(audio)

    def do_POST(self):
        if urlparse(self.path).path != "/log":
            self.send_error(404)
            return
        length = int(self.headers.get("Content-Length", 0))
        try:
            content = json.loads(self.rfile.read(length)).get("content", "").strip()
        except json.JSONDecodeError:
            content = ""
        hook = webhook_url()
        if not content or not hook.startswith("https://discord.com/api/webhooks/"):
            self.send_error(400, "webhook unavailable")
            return
        req = Request(hook, data=json.dumps({"content": content[:1900]}).encode(), headers={"Content-Type": "application/json", "User-Agent": "AvalonTableHelper"})
        try:
            with urlopen(req, timeout=10) as res:
                res.read()
        except Exception as err:
            self.send_error(502, str(err))
            return
        self.send_response(204)
        self.end_headers()

    def log_message(self, fmt, *args):
        super().log_message(fmt, *args)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8765), Handler).serve_forever()
