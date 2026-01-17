# LazyList

An AI-powered task enhancement app that uses local LLMs via Ollama to transform simple task descriptions into structured, actionable items.

## Prerequisites

### Node.js

Ensure you have Node.js 18+ installed:

```bash
node --version  # Should output v18.x.x or higher
```

### Ollama (Local LLM Server)

LazyList uses [Ollama](https://ollama.com) to run AI models locally. Install Ollama for your operating system:

**Windows:**

1. Download the installer from https://ollama.com/download/windows
2. Run the installer
3. Open a terminal and run: `ollama serve`

**macOS:**

```bash
brew install ollama
```

**Linux:**

```bash
curl -fsSL https://ollama.com/install.sh | sh
```

### Pull the Recommended Model

After installing Ollama, pull the recommended model:

```bash
ollama pull llama3.2
```

### Verify Ollama is Running

Start the Ollama server (if not already running):

```bash
ollama serve
```

Test that Ollama is working with this command:

```bash
curl http://localhost:11434/api/generate -d '{"model": "llama3.2", "prompt": "Hi", "stream": false}'
```

You should receive a JSON response with a `"response"` field containing generated text.

## Getting Started

1. Install dependencies:

```bash
npm install
```

2. Copy the environment file:

```bash
cp .env.local.example .env.local
```

3. Run the development server:

```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) with your browser.

## Environment Variables

See `.env.local.example` for available configuration options:

- `OLLAMA_BASE_URL` - Ollama server URL (default: `http://localhost:11434`)
- `OLLAMA_MODEL` - AI model to use (default: `llama3.2`)
- `OLLAMA_TIMEOUT` - Request timeout in milliseconds (default: `30000`)

## Troubleshooting

### Ollama Issues

| Issue | Symptom | Solution |
|-------|---------|----------|
| Ollama not running | "AI service unavailable" error | Run `ollama serve` in terminal |
| Model not pulled | Ollama error about missing model | Run `ollama pull llama3.2` |
| Port conflict | "Port 11434 already in use" | Kill other process using the port |
| Slow first request | 10-30 second delay | Normal - model loading into memory |
| Env vars not loading | `undefined` values | Restart dev server after `.env.local` changes |

### Starting Ollama Server

If Ollama isn't running, start it with:

```bash
ollama serve
```

On Windows, Ollama may run as a background service after installation. Check the system tray.

### First Request is Slow

The first request after starting Ollama takes longer (10-30 seconds) because the model needs to load into memory. Subsequent requests are much faster.

## Tech Stack

- **Framework:** Next.js 14+ with App Router
- **Language:** TypeScript
- **Styling:** Tailwind CSS
- **Components:** shadcn/ui
- **AI:** Ollama (local LLM)

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [Ollama Documentation](https://ollama.com)
- [shadcn/ui Documentation](https://ui.shadcn.com)
