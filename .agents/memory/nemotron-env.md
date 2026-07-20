---
name: Nemotron Agent Environment
description: Config and setup notes for the Nemotron agent skill inside Antigravity
---

# Nemotron Agent Setup

## Active Configuration

- **Default model**: `nvidia/llama-3.1-nemotron-nano-8b-v1`
- **Mode**: Auto-detect (API key → cloud, Ollama → local)
- **Skill path**: `.agents/skills/nemotron-agent/`
- **Repo skills path**: `C:\Users\zudee\Desktop\Nemotron\skills\`
- **Caller script**: `.agents/skills/nemotron-agent\scripts\nemotron_call.py`

## How to Set API Key (one-time)

```powershell
# Temporary (current session only)
$env:NVIDIA_API_KEY = "nvapi-your-key-here"

# Permanent (survives reboots) — run in PowerShell as Admin
[System.Environment]::SetEnvironmentVariable("NVIDIA_API_KEY", "nvapi-your-key-here", "User")
```

Get your free key at: https://build.nvidia.com/ → Sign in → API Keys

## Registered Skills from Nemotron Repo

All skills in `C:\Users\zudee\Desktop\Nemotron\skills\` are loaded:

| Skill | Trigger phrases |
|---|---|
| `nemotron-customize` | "nemotron customize", "set up SFT pipeline", "fine-tune nemotron" |
| `nemotron-nano3` | "nemotron nano", "nano 3" |
| `nemotron-super3` | "nemotron super", "49B" |
| `nemotron-ultra` | "nemotron ultra", "550B" |
| `nemotron-policy-generator` | "generate policy", "nemotron policy" |
| `nemotron-retrieval-recipes` | "nemotron retrieval", "RAG with nemotron" |
| `nemotron-add-model` | "add model to nemotron repo" |
| `nemotron-add-step` | "add step to nemotron" |
| `nemotron-add-pattern` | "add pattern to nemotron" |

## Model Reference

| Model ID | Size | Notes |
|---|---|---|
| `nvidia/llama-3.1-nemotron-nano-8b-v1` | 8B | Default — fast, coding |
| `nvidia/llama-3.1-nemotron-70b-instruct` | 70B | Deep reasoning |
| `nvidia/nemotron-4-340b-instruct` | 340B | Most capable |
| `nemotron-mini` | 4B | Ollama local only |

## Free Tier Limits (NVIDIA API)

- 40 requests/minute
- No daily cap (as of 2026)
- Upgrade at: https://build.nvidia.com/pricing

## Local Ollama Setup (offline alternative)

```powershell
# 1. Download installer
# https://ollama.com/download/windows

# 2. Pull model (run once)
ollama pull nemotron-mini

# 3. Start server (keep open in background)
ollama serve

# 4. Test
ollama run nemotron-mini "Hello, what can you do?"
```
