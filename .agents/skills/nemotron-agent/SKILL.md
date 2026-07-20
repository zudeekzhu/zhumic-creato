---
name: nemotron-agent
description: >
  Call NVIDIA Nemotron models directly as a conversational agent with full tool access.
  Use when the user says "ask nemotron", "use nemotron", "run nemotron", "nemotron help",
  "nemotron answer", or wants to delegate a task specifically to the Nemotron model.
  Supports NVIDIA API (cloud) or local Ollama (offline). Streams responses back inline.
  Do NOT use for generic coding questions — only when the user explicitly wants Nemotron.
---

# nemotron-agent

This skill makes NVIDIA Nemotron available as a first-class agent inside Antigravity.
It can answer questions, reason over code, plan tasks, and use tools — all through the
Nemotron model family.

---

## Prerequisites

You need ONE of the following:

### Option A — NVIDIA API Key (recommended, cloud)
1. Go to https://build.nvidia.com → sign in → API Keys → Create Key
2. Set it as an environment variable:
   ```powershell
   $env:NVIDIA_API_KEY = "nvapi-xxxxxxxxxxxxxxxxxxxx"
   ```
   Or add it permanently in Windows Settings → System → Advanced → Environment Variables.

### Option B — Ollama (local, no GPU needed for small models)
```powershell
# Download from https://ollama.com/download/windows
ollama pull nemotron-mini
```

---

## How to Use

Say any of the following in Antigravity chat:

| What you say | What happens |
|---|---|
| `ask nemotron: [your question]` | Calls Nemotron with your question |
| `use nemotron to [task]` | Delegates a task to Nemotron |
| `nemotron, help me with [topic]` | Starts a Nemotron conversation |
| `run nemotron on [code/problem]` | Sends code/problem to Nemotron |

---

## Execution Instructions

When this skill triggers:

### Step 1 — Detect mode

Check if `NVIDIA_API_KEY` is set:
```powershell
echo $env:NVIDIA_API_KEY
```

- If set → use **NVIDIA API mode** (Model: `nvidia/llama-3.1-nemotron-nano-8b-v1`)
- If not set → check if Ollama is running: `ollama list`
  - If Ollama has `nemotron-mini` → use **Ollama mode**
  - If neither → tell the user to set up one of the two options above

### Step 2 — Call Nemotron

Run the caller script from the skill directory:

```powershell
python "c:\Users\zudee\Desktop\zhumic creato\.agents\skills\nemotron-agent\scripts\nemotron_call.py" `
  --prompt "<USER_PROMPT>" `
  --mode auto
```

The `--mode auto` flag auto-detects API key vs Ollama.

To specify a model:
```powershell
python "..." --prompt "<PROMPT>" --model "nvidia/llama-3.1-nemotron-70b-instruct" --mode api
```

### Step 3 — Present the response

- Stream and display the output inline in the Antigravity chat
- If the response contains code blocks, render them with syntax highlighting
- If the response is a plan or multi-step answer, format it as a numbered list

### Step 4 — Follow-up

After displaying the response:
- Ask: "Would you like to continue this conversation with Nemotron, or take action on the response?"
- If the user wants to continue: call the script again with conversation history via `--history` flag
- If the user wants to act on code/plan: proceed with your normal Antigravity tools

---

## Available Models (NVIDIA API)

| Model | Size | Best for |
|---|---|---|
| `nvidia/llama-3.1-nemotron-nano-8b-v1` | 8B | Fast, coding, default |
| `nvidia/llama-3.1-nemotron-70b-instruct` | 70B | Deep reasoning, analysis |
| `nvidia/nemotron-4-340b-instruct` | 340B | Most capable, complex tasks |
| `nvidia/nemotron-mini` | 4B | Via Ollama, fully local |

---

## Error Handling

| Error | Fix |
|---|---|
| `401 Unauthorized` | API key missing or invalid → set `NVIDIA_API_KEY` |
| `429 Too Many Requests` | Rate limit hit → wait 60s or upgrade NVIDIA plan |
| `Connection refused` (Ollama) | Run `ollama serve` in a terminal first |
| `model not found` (Ollama) | Run `ollama pull nemotron-mini` |

---

## Notes

- **No Antigravity-side limits** — all limits come from NVIDIA's API tier (free: 40 RPM)
- **Context window**: 128K tokens for Nano-8B, 32K for older models
- **Streaming**: enabled by default for responsive output
- **Privacy**: prompts are sent to NVIDIA's servers (API mode) or stay local (Ollama mode)
