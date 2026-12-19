# 4real on Windows: setup guide

Follow these steps in order. Each step has a check, so you know it worked before moving on.
Once the app is running, the same steps are at **http://localhost:3000/setup** with live ✅ / ❌ checks.

---

## Step 1 · Install the tools (once)

Download and run each installer with the default options:

1. **Node.js LTS** – https://nodejs.org (pick "LTS")
2. **Git** – https://git-scm.com/download/win
3. **Ollama** – https://ollama.com/download (Windows)

✅ **Check:** open **PowerShell** (Start menu → type "PowerShell") and run:

```powershell
node -v
git --version
ollama --version
```

All three should print a version number. If one says "not recognized", close PowerShell, open a new one and try again. If it still fails, reinstall that tool.

---

## Step 2 · Download the AI model (once, ~2 GB, needs Wi-Fi)

```powershell
ollama pull qwen2.5:3b
```

✅ **Check:**

```powershell
ollama run qwen2.5:3b "「ちょっと難しいですね」はどういう意味？"
```

You should get an answer explaining the phrase. Type `/bye` to exit.

> Faster laptop or a good GPU? `ollama pull qwen2.5:7b` gives better answers. Then change the `FROM` line in `ollama\Modelfile` to `qwen2.5:7b` before Step 4.

---

## Step 3 · Get the 4real code

```powershell
cd $HOME\Documents
git clone https://github.com/sameermotwani17-cell/4real.git
cd 4real
npm install
```

✅ **Check:** `npm install` ends without red `ERR!` lines (yellow warnings are fine).

---

## Step 4 · Create the 4real model (the "trained" brain)

This bakes the 4real instructions and examples into a local model called `4real-japan`. Run it inside the `4real` folder:

```powershell
ollama create 4real-japan -f ollama\Modelfile
```

✅ **Check:**

```powershell
ollama run 4real-japan "Task: decode_phrase. A coworker said: 「今度ランチでも行きましょう」"
```

It should say it's *shakō jirei* (a polite pleasantry) and suggest replying 「ぜひ！」.

> Changed the Modelfile? Run the same `ollama create` command again; it updates the model.

---

## Step 5 · Check everything at once

```powershell
npm run check-ollama
```

✅ **Check:** every line shows ✅ and a test answer is printed.

---

## Step 6 · Run the app

```powershell
npm run dev
```

Open **http://localhost:3000** in Chrome or Edge.

- **/setup** – live checks; press **Run test** to see the model answer.
- **/demo** – the recording page (TAP → TRANSLATE → BELONG).
- **/passport** – the digital passport (good for slides).
- **/portal** – the institution side.
- **/developers** – API docs.

✅ **Check:** on `/demo`, the AI badge says **"Live local model"** (not "Saved answers").

---

## Step 7 · Prove it's offline

1. Make sure the app is running and `/setup` shows all ✅.
2. Turn on **airplane mode** (Windows: Action Center → Airplane mode).
3. On `/setup`, press **Run test** again.

✅ **Check:** it still answers. That proves 0 bytes go to the cloud. Record the demo in this mode.

---

## Step 8 · Record the demo (60 s)

- **Win + Alt + R** starts/stops recording (Xbox Game Bar), or use Clipchamp.
- Put Chrome in full screen (**F11**) on `/demo`.
- Click through the scenes: **TAP → TRANSLATE → BELONG**.
- In the bank scene, choose **Review translation**, read the Japanese fields, then **Confirm and share**.
- Videos are saved in `Videos\Captures`.

---

## Troubleshooting

| Problem | Fix |
|---|---|
| `ollama` is "not recognized" | Open a new PowerShell window. If it still fails, reinstall Ollama. |
| `/setup` says Ollama isn't running | Open the Ollama app from the Start menu (it sits in the system tray), then refresh. |
| First answer is very slow | Normal: the model loads into memory on first use. Later answers are faster. Run one test before recording. |
| Answers are slow on every try | Use `qwen2.5:1.5b` instead: `ollama pull qwen2.5:1.5b`, change `FROM` in the Modelfile, re-run Step 4. |
| `ollama create` says file not found | Make sure you're inside the `4real` folder and the file is `ollama\Modelfile` with no `.txt` at the end. |
| Port 3000 is busy | Run `npm run dev -- -p 3001` and open http://localhost:3001. |
| The model gives a strange katakana name | The app checks it and falls back to a pre-checked spelling automatically, so the demo still works. |
