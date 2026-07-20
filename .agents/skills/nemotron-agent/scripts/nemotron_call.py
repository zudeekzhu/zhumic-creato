#!/usr/bin/env python3
"""
nemotron_call.py — Antigravity helper script for calling NVIDIA Nemotron models.

Usage:
    python nemotron_call.py --prompt "Your question here"
    python nemotron_call.py --prompt "..." --mode api
    python nemotron_call.py --prompt "..." --mode ollama
    python nemotron_call.py --prompt "..." --model "nvidia/llama-3.1-nemotron-70b-instruct"
    python nemotron_call.py --prompt "..." --history '[{"role":"user","content":"hi"},{"role":"assistant","content":"hello!"}]'

Exit codes:
    0 — success
    1 — missing dependency (install with: pip install openai)
    2 — authentication error (set NVIDIA_API_KEY env var)
    3 — connection error (check internet or start Ollama)
    4 — model not found
"""

import argparse
import json
import os
import sys


# ── Dependency check ────────────────────────────────────────────────────────

try:
    from openai import OpenAI, AuthenticationError, NotFoundError
except ImportError:
    print(
        "[nemotron-agent] ERROR: 'openai' package not installed.\n"
        "Fix: pip install openai\n"
        "Or:  pip install openai httpx",
        file=sys.stderr,
    )
    sys.exit(1)


# ── Config ───────────────────────────────────────────────────────────────────

NVIDIA_BASE_URL = "https://integrate.api.nvidia.com/v1"
OLLAMA_BASE_URL = "http://localhost:11434/v1"

DEFAULT_API_MODEL    = "nvidia/nemotron-mini-4b-instruct"
DEFAULT_OLLAMA_MODEL = "nemotron-mini"

SYSTEM_PROMPT = (
    "You are NVIDIA Nemotron, a powerful AI assistant optimized for agentic coding, "
    "reasoning, and multi-step problem solving. You are integrated into the Antigravity "
    "IDE. Be direct, concise, and actionable. When writing code, prefer complete, "
    "runnable examples. When explaining, use markdown formatting."
)


# ── Argument parsing ─────────────────────────────────────────────────────────

def parse_args():
    parser = argparse.ArgumentParser(
        description="Call NVIDIA Nemotron from Antigravity"
    )
    parser.add_argument("--prompt",  required=True, help="User message to send")
    parser.add_argument(
        "--mode",
        choices=["auto", "api", "ollama"],
        default="auto",
        help="auto=detect env, api=NVIDIA API, ollama=local Ollama",
    )
    parser.add_argument(
        "--model", default=None,
        help="Override model name (e.g. nvidia/llama-3.1-nemotron-70b-instruct)"
    )
    parser.add_argument(
        "--history", default=None,
        help="JSON array of prior {role, content} message dicts for multi-turn"
    )
    parser.add_argument(
        "--temperature", type=float, default=0.6,
        help="Sampling temperature (0.0–1.0)"
    )
    parser.add_argument(
        "--max-tokens", type=int, default=2048,
        help="Max tokens in response"
    )
    parser.add_argument(
        "--no-stream", action="store_true",
        help="Disable streaming (get full response at once)"
    )
    return parser.parse_args()


# ── Mode detection ────────────────────────────────────────────────────────────

def detect_mode():
    """Auto-detect whether to use NVIDIA API or Ollama."""
    api_key = os.environ.get("NVIDIA_API_KEY", "").strip()
    if api_key:
        return "api", api_key
    # Check if Ollama is reachable
    try:
        import urllib.request
        urllib.request.urlopen("http://localhost:11434", timeout=2)
        return "ollama", "ollama"  # Ollama uses a dummy key
    except Exception:
        pass
    return None, None


# ── Client factory ────────────────────────────────────────────────────────────

def make_client(mode: str, api_key: str) -> tuple:
    """Return (client, model, base_url)."""
    if mode == "api":
        key = os.environ.get("NVIDIA_API_KEY", api_key).strip()
        if not key:
            print(
                "[nemotron-agent] ERROR: NVIDIA_API_KEY not set.\n"
                "Get a free key at https://build.nvidia.com → API Keys\n"
                "Then: $env:NVIDIA_API_KEY = 'nvapi-...'",
                file=sys.stderr,
            )
            sys.exit(2)
        client = OpenAI(base_url=NVIDIA_BASE_URL, api_key=key)
        return client, DEFAULT_API_MODEL
    else:  # ollama
        client = OpenAI(base_url=OLLAMA_BASE_URL, api_key="ollama")
        return client, DEFAULT_OLLAMA_MODEL


# ── Main ──────────────────────────────────────────────────────────────────────

def main():
    args = parse_args()

    # Resolve mode
    if args.mode == "auto":
        mode, key = detect_mode()
        if mode is None:
            print(
                "[nemotron-agent] ERROR: No NVIDIA API key and Ollama not running.\n"
                "\nOption A (cloud): Set NVIDIA_API_KEY environment variable\n"
                "  → Get key at https://build.nvidia.com/\n"
                "  → $env:NVIDIA_API_KEY = 'nvapi-...'\n"
                "\nOption B (local): Install and start Ollama\n"
                "  → Download: https://ollama.com/download/windows\n"
                "  → ollama pull nemotron-mini\n"
                "  → ollama serve",
                file=sys.stderr,
            )
            sys.exit(3)
    else:
        mode = args.mode
        key  = os.environ.get("NVIDIA_API_KEY", "ollama")

    # Build client
    client, default_model = make_client(mode, key)
    model = args.model or default_model

    # Build messages
    messages = [{"role": "system", "content": SYSTEM_PROMPT}]

    if args.history:
        try:
            history = json.loads(args.history)
            messages.extend(history)
        except json.JSONDecodeError as e:
            print(f"[nemotron-agent] WARNING: Could not parse --history: {e}", file=sys.stderr)

    messages.append({"role": "user", "content": args.prompt})

    # Print header
    endpoint = NVIDIA_BASE_URL if mode == "api" else OLLAMA_BASE_URL
    print(f"[nemotron-agent] Model: {model}  |  Endpoint: {endpoint}\n")
    print("-" * 60)

    # Call model
    try:
        if args.no_stream:
            response = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=args.temperature,
                max_tokens=args.max_tokens,
                stream=False,
            )
            print(response.choices[0].message.content)
        else:
            # Streaming
            stream = client.chat.completions.create(
                model=model,
                messages=messages,
                temperature=args.temperature,
                max_tokens=args.max_tokens,
                stream=True,
            )
            for chunk in stream:
                delta = chunk.choices[0].delta
                if delta and delta.content:
                    print(delta.content, end="", flush=True)
            print()  # newline after stream

    except AuthenticationError:
        print(
            "\n[nemotron-agent] ERROR: Authentication failed.\n"
            "Your NVIDIA_API_KEY is invalid or expired.\n"
            "Regenerate at: https://build.nvidia.com/ → API Keys",
            file=sys.stderr,
        )
        sys.exit(2)
    except NotFoundError:
        print(
            f"\n[nemotron-agent] ERROR: Model '{model}' not found.\n"
            "Check available models at: https://build.nvidia.com/explore/discover\n"
            "Or for Ollama: ollama list",
            file=sys.stderr,
        )
        sys.exit(4)
    except ConnectionError as e:
        print(
            f"\n[nemotron-agent] ERROR: Connection failed: {e}\n"
            "For Ollama: make sure 'ollama serve' is running.\n"
            "For API: check your internet connection.",
            file=sys.stderr,
        )
        sys.exit(3)
    except Exception as e:
        print(f"\n[nemotron-agent] ERROR: {e}", file=sys.stderr)
        sys.exit(1)

    print("\n" + "-" * 60)
    print(f"[nemotron-agent] Done.")


if __name__ == "__main__":
    main()
