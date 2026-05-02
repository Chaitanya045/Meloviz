'use server';

import { redirect } from 'next/navigation';

import { createEmptyProject } from '@/lib/server/projects';
import { uploadProjectAssets } from '@/lib/server/upload-project-assets';

const readString = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return typeof value === 'string' ? value.trim() : '';
};

const readFile = (formData: FormData, key: string) => {
  const value = formData.get(key);
  return value instanceof File && value.size > 0 ? value : null;
};

export async function createProjectAction(formData: FormData) {
  const title = readString(formData, 'title') || 'Untitled Song';
  const lyricsStyle = readString(formData, 'lyricsStyle') as 'apple' | 'minimal' | 'karaoke';
  const backgroundMode = readString(formData, 'backgroundMode') as 'upload-image' | 'aceternity' | 'random-animated';
  const animatedPreset = readString(formData, 'animatedPreset') as 'aceternity' | 'aurora' | 'sunset-drift' | '';
  const audioFile = readFile(formData, 'audioFile');
  const lyricsFile = readFile(formData, 'lyricsFile');
  const backgroundFile = readFile(formData, 'backgroundFile');

  if (!audioFile) {
    throw new Error('Audio file is required.');
  }

  if (backgroundMode === 'upload-image' && !backgroundFile) {
    throw new Error('Background image is required when using an uploaded background.');
  }

  const project = await createEmptyProject({
    title,
    lyricsStyle,
    backgroundMode,
    animatedPreset: animatedPreset || null,
  });

  await uploadProjectAssets({
    projectId: project.id,
    audioFile,
    lyricsFile,
    backgroundFile,
    backgroundMode,
  });

  redirect(`/projects/${project.id}`);
}
