'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';

import { ANIMATED_PRESET_IDS, BACKGROUND_MODES, LYRICS_STYLE_IDS, type BackgroundMode } from '@/lib/types';
import { createEmptyProject, removeProjectScaffolding } from '@/lib/server/projects';
import { uploadProjectAssets } from '@/lib/server/upload-project-assets';

export type CreateProjectActionState = {
  error: string | null;
  revision: number;
  backgroundMode: BackgroundMode;
};

const MAX_AUDIO_BYTES = 75 * 1024 * 1024;
const MAX_BACKGROUND_BYTES = 10 * 1024 * 1024;
const MAX_LYRICS_BYTES = 1024 * 1024;

const createProjectSchema = z.object({
  title: z
    .string()
    .trim()
    .max(120, 'Song title must be 120 characters or fewer.')
    .transform((title) => title || 'Untitled Song'),
  lyricsStyle: z.enum(LYRICS_STYLE_IDS),
  backgroundMode: z.enum(BACKGROUND_MODES),
});

const readFile = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
};

const validateFile = ({
  file,
  label,
  extensions,
  maxBytes,
}: {
  file: File;
  label: string;
  extensions: readonly string[];
  maxBytes: number;
}) => {
  const normalizedName = file.name.toLowerCase();
  if (!extensions.some((extension) => normalizedName.endsWith(extension))) {
    return `${label} must use one of these file types: ${extensions.join(', ')}.`;
  }

  if (file.size > maxBytes) {
    return `${label} is too large. Maximum size: ${Math.floor(maxBytes / 1024 / 1024)} MB.`;
  }

  return null;
};

export async function createProjectAction(
  previousState: CreateProjectActionState,
  formData: FormData
): Promise<CreateProjectActionState> {
  const submittedBackgroundMode = formData.get('backgroundMode');
  const backgroundMode: BackgroundMode =
    submittedBackgroundMode === 'aceternity' || submittedBackgroundMode === 'random-animated' ? submittedBackgroundMode : 'upload-image';

  const fail = (error: string): CreateProjectActionState => ({
    error,
    revision: previousState.revision + 1,
    backgroundMode,
  });

  const input = createProjectSchema.safeParse({
    title: formData.get('title'),
    lyricsStyle: formData.get('lyricsStyle'),
    backgroundMode: submittedBackgroundMode,
  });

  if (!input.success) {
    return fail(input.error.issues[0]?.message ?? 'Check the project details and try again.');
  }

  const audioFile = readFile(formData, 'audioFile');
  const lyricsFile = readFile(formData, 'lyricsFile');
  const backgroundFile = readFile(formData, 'backgroundFile');

  if (!audioFile) {
    return fail('Audio file is required.');
  }

  const audioError = validateFile({
    file: audioFile,
    label: 'Audio file',
    extensions: ['.mp3', '.wav', '.m4a', '.aac', '.ogg', '.flac'],
    maxBytes: MAX_AUDIO_BYTES,
  });
  if (audioError) {
    return fail(audioError);
  }

  if (lyricsFile) {
    const lyricsError = validateFile({
      file: lyricsFile,
      label: 'Lyrics file',
      extensions: ['.txt'],
      maxBytes: MAX_LYRICS_BYTES,
    });
    if (lyricsError) {
      return fail(lyricsError);
    }
  }

  if (input.data.backgroundMode === 'upload-image' && !backgroundFile) {
    return fail('Background image is required when using an uploaded background.');
  }

  if (backgroundFile) {
    const backgroundError = validateFile({
      file: backgroundFile,
      label: 'Background image',
      extensions: ['.png', '.jpg', '.jpeg', '.webp'],
      maxBytes: MAX_BACKGROUND_BYTES,
    });
    if (backgroundError) {
      return fail(backgroundError);
    }
  }

  let projectId: string | null = null;

  try {
    const project = await createEmptyProject({
      title: input.data.title,
      lyricsStyle: input.data.lyricsStyle,
      backgroundMode: input.data.backgroundMode,
      animatedPreset: input.data.backgroundMode === 'aceternity' ? ANIMATED_PRESET_IDS[0] : null,
    });
    projectId = project.id;

    await uploadProjectAssets({
      projectId,
      audioFile,
      lyricsFile,
      backgroundFile,
      backgroundMode: input.data.backgroundMode,
    });
  } catch (error) {
    console.error('Failed to create project.', error);

    if (projectId) {
      try {
        await removeProjectScaffolding(projectId);
      } catch (cleanupError) {
        console.error(`Failed to clean up incomplete project ${projectId}.`, cleanupError);
      }
    }

    return fail('Could not create the project. Check the selected files and try again.');
  }

  redirect(`/projects/${projectId}`);
}
