# Meloviz

Meloviz is a local-first lyric-video workstation. Upload a track, optionally
provide a lyric sheet, choose a visual treatment, and render a 30-second preview
or a full H.264 video from the browser.

The app keeps project files on the local machine. It does not require an API key
or send audio to a hosted transcription service.

## What it uses

- Next.js 16, React 19, Tailwind CSS 4, and Shadcn UI
- Remotion for browser-based video composition and H.264 rendering
- OpenAI Whisper for local transcription and word timing
- FFmpeg/ffprobe for audio inspection and rendered media

The interface and motion rules are documented in
[`docs/DESIGN.md`](docs/DESIGN.md).

## Requirements

- Node.js 20.9 or newer
- npm
- [uv](https://docs.astral.sh/uv/getting-started/installation/)
- FFmpeg, including the `ffmpeg` and `ffprobe` commands

Whisper supports Python through 3.13. The setup command below creates a
project-local Python 3.13 environment even when the system Python is newer.

## Setup

```bash
npm install
npm run setup:python
npm run doctor
```

`setup:python` installs the pinned Whisper release and CPU-only PyTorch wheels in
`.venv`. The virtual environment is ignored by Git. On its first transcription,
Whisper also downloads the `small.en` model into the user's model cache.

Start the app:

```bash
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

## Workflow

1. Upload an MP3, WAV, M4A, AAC, OGG, or FLAC file.
2. Optionally upload a plain-text lyric sheet for alignment against the audio.
3. Choose a lyric style and either an uploaded or animated background.
4. Open the created project and render a preview.
5. Render and download the final master after reviewing the preview.

Projects are stored under `storage/projects`. Browser-readable copies of source
media and finished renders are placed under `public/runtime`. Both locations are
ignored by Git and can be removed when their projects are no longer needed.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run build` | Create and type-check a production build |
| `npm start` | Serve the production build |
| `npm test` | Run project and workflow tests |
| `npm run lint` | Run ESLint |
| `npm run setup:python` | Create `.venv` and install Whisper with CPU PyTorch |
| `npm run doctor` | Verify FFmpeg, ffprobe, Python, and Whisper |
| `npm run job -- <id> <preview\|final>` | Run one render job in the foreground |

## Runtime configuration

Meloviz uses `.venv/bin/python` (or `.venv\Scripts\python.exe` on Windows) when
present. Set `MELOVIZ_PYTHON` to an alternative Python executable if needed.
That interpreter must be able to `import whisper`.

Production builds download the configured Google Fonts through `next/font`.
The build machine therefore needs outbound access to Google Fonts, or the fonts
must be converted to local assets.

## Verification

Before merging a change:

```bash
npm run doctor
npm test
npm run lint
npm run build
```

Rendering is intentionally serialized per project. A preview and final render
cannot run at the same time, which prevents concurrent jobs from overwriting
project state or saturating the local renderer.

## Troubleshooting

- **`No module named whisper`**: run `npm run setup:python`, then
  `npm run doctor`.
- **FFmpeg is missing**: install FFmpeg with your operating system's package
  manager and ensure both commands are on `PATH`.
- **The first render is slow**: the Whisper model and Remotion browser may be
  downloaded on first use.
- **A render failed**: open the project workspace for its recorded job error,
  fix the runtime issue, and retry the export.
