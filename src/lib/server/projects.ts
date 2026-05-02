import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';

import {
  APP_NAME,
  DEFAULT_FPS,
  FINAL_CODEC,
  FINAL_HEIGHT,
  FINAL_OUT_NAME,
  FINAL_WIDTH,
  PREVIEW_CODEC,
  PREVIEW_HEIGHT,
  PREVIEW_OUT_NAME,
  PREVIEW_WIDTH,
  PUBLIC_RUNTIME_ROOT,
  STORAGE_ROOT,
} from '../constants';
import { pickRandomAnimatedPreset } from '../background-presets';
import type {
  BackgroundConfig,
  JobKind,
  JobStatus,
  LyricData,
  ProjectCreateInput,
  ProjectRecord,
  RenderJob,
} from '../types';
import { ensureDir, fileExists, listDirectories, readJson, resolveFromRoot, writeJson } from './fs';

const projectFileName = 'project.json';

const makeJob = (kind: JobKind): RenderJob => ({
  kind,
  status: 'idle',
  startedAt: null,
  finishedAt: null,
  error: null,
});

const toSafeSlug = (value: string) => {
  const normalized = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return normalized || 'untitled-song';
};

export const getProjectDir = (projectId: string) => resolveFromRoot(STORAGE_ROOT, projectId);
export const getProjectPublicDir = (projectId: string) => resolveFromRoot(PUBLIC_RUNTIME_ROOT, projectId);
export const getProjectPublicAssetsDir = (projectId: string) => path.join(getProjectPublicDir(projectId), 'assets');
export const getProjectFile = (projectId: string) => path.join(getProjectDir(projectId), projectFileName);
export const getAssetsDir = (projectId: string) => path.join(getProjectDir(projectId), 'assets');
export const getDataDir = (projectId: string) => path.join(getProjectDir(projectId), 'data');
export const getRendersDir = (projectId: string) => path.join(getProjectDir(projectId), 'renders');

export const getPreviewOutputPath = (projectId: string) => path.join(getRendersDir(projectId), PREVIEW_OUT_NAME);
export const getFinalOutputPath = (projectId: string) => path.join(getRendersDir(projectId), FINAL_OUT_NAME);

export const getRelativePublicArtifactPath = (projectId: string, fileName: string) => `/runtime/projects/${projectId}/${fileName}`;
export const getRelativePublicAssetPath = (projectId: string, fileName: string) => `/runtime/projects/${projectId}/assets/${fileName}`;

export const ensureProjectScaffolding = async (projectId: string) => {
  await Promise.all([
    ensureDir(getProjectDir(projectId)),
    ensureDir(getProjectPublicDir(projectId)),
    ensureDir(getProjectPublicAssetsDir(projectId)),
    ensureDir(getAssetsDir(projectId)),
    ensureDir(getDataDir(projectId)),
    ensureDir(getRendersDir(projectId)),
  ]);
};

const resolveBackground = (input: ProjectCreateInput, projectId: string): BackgroundConfig => {
  if (input.backgroundMode === 'random-animated') {
    return {
      mode: 'random-animated',
      uploadedImageFileName: null,
      animatedPreset: pickRandomAnimatedPreset(projectId),
    };
  }

  return {
    mode: input.backgroundMode,
    uploadedImageFileName: null,
    animatedPreset: input.animatedPreset,
  };
};

export const createEmptyProject = async (input: ProjectCreateInput) => {
  const projectId = `${toSafeSlug(input.title)}-${randomUUID().slice(0, 8)}`;
  await ensureProjectScaffolding(projectId);

  const project: ProjectRecord = {
    id: projectId,
    title: input.title || 'Untitled Song',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'draft',
    hasLyricsFile: false,
    lyricsSource: 'transcribed',
    lyricsStyle: input.lyricsStyle,
    background: resolveBackground(input, projectId),
    assets: {
      audioFileName: null,
      lyricsFileName: null,
      backgroundImageFileName: null,
      generatedLyricsFileName: null,
      generatedDataFileName: null,
      transcriptFileName: null,
    },
    lyricData: null,
    preview: {
      fileName: null,
      relativePath: null,
      width: PREVIEW_WIDTH,
      height: PREVIEW_HEIGHT,
      codec: PREVIEW_CODEC,
      createdAt: null,
    },
    final: {
      fileName: null,
      relativePath: null,
      width: FINAL_WIDTH,
      height: FINAL_HEIGHT,
      codec: FINAL_CODEC,
      createdAt: null,
    },
    jobs: {
      preview: makeJob('preview'),
      final: makeJob('final'),
    },
  };

  await writeProject(project);
  return project;
};

export const readProject = async (projectId: string) => {
  const file = getProjectFile(projectId);
  if (!(await fileExists(file))) {
    return null;
  }

  return readJson<ProjectRecord>(file);
};

export const writeProject = async (project: ProjectRecord) => {
  const normalized = {
    ...project,
    updatedAt: new Date().toISOString(),
  } satisfies ProjectRecord;

  await writeJson(getProjectFile(project.id), normalized);
  return normalized;
};

export const listProjects = async () => {
  const root = resolveFromRoot(STORAGE_ROOT);
  const projectIds = await listDirectories(root);
  const projects = await Promise.all(projectIds.map((projectId) => readProject(projectId)));

  return projects
    .filter((project): project is ProjectRecord => project !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const updateProject = async (projectId: string, updater: (current: ProjectRecord) => ProjectRecord | Promise<ProjectRecord>) => {
  const current = await readProject(projectId);
  if (!current) {
    throw new Error(`Project not found: ${projectId}`);
  }

  const next = await updater(current);
  return writeProject(next);
};

export const setProjectLyricData = async (projectId: string, lyricData: LyricData, source: ProjectRecord['lyricsSource']) => {
  return updateProject(projectId, (project) => ({
    ...project,
    status: 'ready',
    lyricsSource: source,
    lyricData: {
      ...lyricData,
      fps: lyricData.fps || DEFAULT_FPS,
    },
  }));
};

export const setJobState = async (projectId: string, kind: JobKind, status: JobStatus, error: string | null = null) => {
  return updateProject(projectId, (project) => ({
    ...project,
    status: status === 'failed' ? 'failed' : status === 'completed' ? project.status : 'processing',
    jobs: {
      ...project.jobs,
      [kind]: {
        ...project.jobs[kind],
        status,
        error,
        startedAt: status === 'running' ? new Date().toISOString() : project.jobs[kind].startedAt,
        finishedAt: status === 'completed' || status === 'failed' ? new Date().toISOString() : null,
      },
    },
  }));
};

export const setRenderArtifact = async (projectId: string, kind: JobKind, fileName: string) => {
  const target = kind === 'preview' ? 'preview' : 'final';

  return updateProject(projectId, (project) => ({
    ...project,
    status: 'completed',
    [target]: {
      ...project[target],
      fileName,
      relativePath: getRelativePublicArtifactPath(projectId, fileName),
      createdAt: new Date().toISOString(),
    },
    jobs: {
      ...project.jobs,
      [kind]: {
        ...project.jobs[kind],
        status: 'completed',
        error: null,
        finishedAt: new Date().toISOString(),
      },
    },
  }));
};

export const getAssetPath = (projectId: string, fileName: string | null) => {
  if (!fileName) {
    return null;
  }

  return path.join(getAssetsDir(projectId), fileName);
};

export const getDataPath = (projectId: string, fileName: string | null) => {
  if (!fileName) {
    return null;
  }

  return path.join(getDataDir(projectId), fileName);
};

export const copyArtifactToPublic = async (projectId: string, sourcePath: string, targetFileName: string) => {
  await ensureProjectScaffolding(projectId);
  const target = path.join(getProjectPublicDir(projectId), targetFileName);
  await fs.copyFile(sourcePath, target);
};

export const getProjectDisplayTitle = (project: Pick<ProjectRecord, 'title' | 'id'>) => {
  return project.title || `${APP_NAME} Project ${project.id}`;
};
