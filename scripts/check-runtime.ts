import { promisify } from 'node:util';
import { execFile as execFileCallback } from 'node:child_process';

import { resolvePythonExecutable } from '../src/lib/server/runtime';

const execFile = promisify(execFileCallback);

const checkCommand = async (command: string, args: string[], label: string) => {
  try {
    const { stdout, stderr } = await execFile(command, args, {
      cwd: process.cwd(),
      maxBuffer: 1024 * 1024,
    });
    const detail = `${stdout}\n${stderr}`.trim().split('\n')[0];
    console.log(`✓ ${label}${detail ? ` — ${detail}` : ''}`);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error(`✗ ${label} — ${message}`);
    process.exitCode = 1;
  }
};

const main = async () => {
  const python = await resolvePythonExecutable();

  await checkCommand('ffmpeg', ['-version'], 'FFmpeg');
  await checkCommand('ffprobe', ['-version'], 'ffprobe');
  await checkCommand(
    python,
    ['-c', 'import sys, whisper; print(f"Python {sys.version.split()[0]}, Whisper import OK")'],
    'Whisper runtime'
  );

  if (process.exitCode) {
    console.error('\nRun `npm run setup:python`, then retry `npm run doctor`.');
  }
};

void main();
