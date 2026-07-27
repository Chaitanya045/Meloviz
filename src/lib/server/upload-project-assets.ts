import path from 'node:path';

import type { BackgroundMode } from '../types';
import { getAssetsDir, getProjectPublicAssetsDir, updateProject } from './projects';
import { ensureDir, writeBuffer } from './fs';

const sanitizeFileName = (value: string) => {
  const ext = path.extname(value);
  const name = path.basename(value, ext).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return `${name || 'file'}${ext.toLowerCase()}`;
};

const toBuffer = async (file: File) => {
  return Buffer.from(await file.arrayBuffer());
};

export const uploadProjectAssets = async ({
  projectId,
  audioFile,
  lyricsFile,
  backgroundFile,
  backgroundMode,
}: {
  projectId: string;
  audioFile: File;
  lyricsFile: File | null;
  backgroundFile: File | null;
  backgroundMode: BackgroundMode;
}) => {
  const assetsDir = getAssetsDir(projectId);
  const publicAssetsDir = getProjectPublicAssetsDir(projectId);
  await ensureDir(assetsDir);
  await ensureDir(publicAssetsDir);

  const audioFileName = sanitizeFileName(audioFile.name || 'audio.wav');
  const audioBuffer = await toBuffer(audioFile);
  await Promise.all([
    writeBuffer(path.join(/* turbopackIgnore: true */ assetsDir, audioFileName), audioBuffer),
    writeBuffer(path.join(/* turbopackIgnore: true */ publicAssetsDir, audioFileName), audioBuffer),
  ]);

  let lyricsFileName: string | null = null;
  if (lyricsFile && lyricsFile.size > 0) {
    lyricsFileName = sanitizeFileName(lyricsFile.name || 'lyrics.txt');
    await writeBuffer(path.join(/* turbopackIgnore: true */ assetsDir, lyricsFileName), await toBuffer(lyricsFile));
  }

  let backgroundImageFileName: string | null = null;
  if (backgroundMode === 'upload-image' && backgroundFile && backgroundFile.size > 0) {
    backgroundImageFileName = sanitizeFileName(backgroundFile.name || 'background.png');
    const backgroundBuffer = await toBuffer(backgroundFile);
    await Promise.all([
      writeBuffer(path.join(/* turbopackIgnore: true */ assetsDir, backgroundImageFileName), backgroundBuffer),
      writeBuffer(path.join(/* turbopackIgnore: true */ publicAssetsDir, backgroundImageFileName), backgroundBuffer),
    ]);
  }

  return updateProject(projectId, (project) => ({
    ...project,
    hasLyricsFile: Boolean(lyricsFileName),
    lyricsSource: lyricsFileName ? 'uploaded' : 'transcribed',
    assets: {
      ...project.assets,
      audioFileName,
      lyricsFileName,
      backgroundImageFileName,
    },
    background: {
      ...project.background,
      uploadedImageFileName: backgroundImageFileName,
    },
  }));
};
