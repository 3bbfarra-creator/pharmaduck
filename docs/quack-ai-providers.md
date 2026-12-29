# 🦆 Quack's AI providers

As of 2026-12-29. Taken from the code (`CHAIN` and `PROV` in `workers/transfer/src/duck.js`, plus `duckRoute.js`, `duckMind.js`, `duckTrust.js`, `duckVercel.js`, `duckWeb.js`) and from the keys the last test-site deploy put on the worker. It says what is wired in, not who answers right now: for that, use «افحص الموديلات» on `/dev/quack`.

**In short:** 9 providers can write answers on the test site, Cloudflare reads and searches, and Tavily searches the web. Vercel is connected but switched off, and Upstage is still in its exam.

## Writing the answers

"Cap" is our own daily limit per model, not always the provider's.

| Provider | Models (id in the code) | Cap a day | Key | What it is for |
|---|---|---|---|---|
| **Google Gemini API** | Flash-Lite latest (`gemini`) | 480 | `GEMINI_API_KEY` | Everyday answers, risky questions, the router |
| | Gemini 3.1 Flash-Lite (`gemini31`) | 480 | same | Everyday answers, second reader |
| | Gemma 4 26B (`gemma`) | 7000 | same | Reads pictures, reviews ordinary answers, prepares answers |
| | Gemma 4 31B (`gemma4`) | 7000 | same | Everyday and prepared answers |
| | Flash latest (`gemini2`), 3.6 Flash (`gemini36`), 3 Flash Preview (`gemini3p`), Gemini 4 Hydrogen (`hydrogen`), Helium (`helium`) | 20 each | same | Drawings first |
| **Groq** | GPT-OSS 120B (`groq2`) | 45 | `GROQ_API_KEY` | First for risky and hard questions, second reader |
| | GPT-OSS 20B (`groq`) | 45 | same | Second reader, spare |
| | Qwen 3.8 27B (`qwen`) | 45 | same | Pictures |
| **Kado** | DeepSeek V4.1 Flash (`kado`) | 2000 | `KADO_API_KEY` | First for an ordinary question |
| **OpenRouter** (`:free` only) | GLM-5.3 (`openrouter`), INTELLECT-4 (`openrouter2`), or a free stand-in | 25 each | `OPENROUTER_API_KEY` | Risky and hard questions, spare |
| **Z.ai** | GLM-4.7-Flash, else 4.5-Flash (`zai`) | 300 | `ZAI_API_KEY` | Hard questions |
| | GLM-4.6V-Flash (`glmv`) | 200 | same | Pictures only, last |
| **Kilo gateway** | Particle-1 (`particle`), INTELLECT-4 (`kilo`) | 200 each | none | Particle-1: hard questions. INTELLECT-4: spare |
| | Glyph (`glyph`), Beam (`beam`) | 100 each | none | Spares, Beam near the end |
| **CLōD** | Gemma 4 31B (`clod`) | 45 | `CLOD_API_KEY` | Last in line, not measured yet |
| **Requesty** | Gemma 4 31B (`requesty`) | 190 | `REQUESTY_API_KEY` | Last in line, not measured yet |
| **Vercel AI Gateway** ⏸️ | GPT-OSS 120B (`vgoss`), Gemma 4 26B (`vggem`) | 150 each | `AI_GATEWAY_API_KEY` | **Off** until Quack is published (`DUCK_VERCEL:off`) |
| **Upstage** 🧪 | Solar Pro 4 (`solar`) | 100 | `UPSTAGE_API_KEY` | **Exam only**: `staging.yml` does not put its key on the site |

🔒 A student's own file or picture never goes to **Kado, Kilo or Requesty** (`open: true`: they may keep what they are sent).

🔑 A student can link their own Gemini key («اربط مفتاحك»). It is the same Google provider, on the student's allowance.

## Behind the scenes

| Provider | Models | What it is for |
|---|---|---|
| **Cloudflare Workers AI** (the `AI` binding, no key) | Llama 3.1 8B, then GLM-4.7-Flash, then Mistral Small 3.1 24B | The router and small jobs |
| | `bge-m3` | Search by meaning |
| | `bge-reranker-base` | Picks the best passages |
| **Vercel AI Gateway** ⏸️ | Nova Micro, Llama 3.1 8B; Voyage rerank-3, 2.5-lite, 3-lite | Takes over when Cloudflare's day is used up (off for now) |
| **Google Gemini API** | Flash-Lite latest, 3.1 Flash-Lite, with Google Search | Web search, tried first |
| **Tavily** | A search service, not a model (`TAVILY_API_KEY`) | Web search, tried second |

## No longer used

Their settings are still in the code, but no answer is asked of them.

| Provider | Why it left | Key still on the test worker |
|---|---|---|
| Mistral (its own API) | Stopped answering | Yes |
| Cerebras | Stopped answering | No |
| SambaNova | Needs bought credit | Yes |
| Ollama Cloud | The free plan refuses every model | Yes |
| Experiential Labs | Free only with the $20 Pro plan | Yes |
| OVHcloud | One free request a year per model | No key needed |

## Where it runs

All of this is the **test site**. pharmaduck.com's worker gets none of these provider keys from `deploy.yml` until Quack is published there.
