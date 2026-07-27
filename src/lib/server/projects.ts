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
import { ensureDir, fileExists, listDirectories, readJson, removeDirectory, writeJson } from './fs';

const PROJECT_ID_PATTERN = /^(?=.{10,96}$)[a-z0-9]+(?:-[a-z0-9]+)*-[a-f0-9]{8}$/;
const SAFE_FILE_NAME_PATTERN = /^[a-zA-Z0-9][a-zA-Z0-9._-]*$/;
const projectFileName = 'project.json';
const storageRoot = path.join(/* turbopackIgnore: true */ process.cwd(), 'storage', 'projects');
const publicRuntimeRoot = path.join(/* turbopackIgnore: true */ process.cwd(), 'public', 'runtime', 'projects');
const projectUpdateQueues = new Map<string, Promise<void>>();

export const isProjectId = (value: string) => PROJECT_ID_PATTERN.test(value);

const assertProjectId = (projectId: string) => {
  if (!isProjectId(projectId)) {
    throw new Error('Invalid project ID.');
  }
};

const isSafeFileName = (fileName: string) => SAFE_FILE_NAME_PATTERN.test(fileName);

const assertSafeFileName = (fileName: string) => {
  if (!isSafeFileName(fileName)) {
    throw new Error('Invalid project file name.');
  }
};

const withSerializedProjectUpdate = async <T>(projectId: string, update: () => Promise<T>) => {
  const previous = projectUpdateQueues.get(projectId) ?? Promise.resolve();
  let release = () => {};
  const current = new Promise<void>((resolve) => {
    release = resolve;
  });
  const queued = previous.then(() => current);
  projectUpdateQueues.set(projectId, queued);

  await previous;
  try {
    return await update();
  } finally {
    release();
    if (projectUpdateQueues.get(projectId) === queued) {
      projectUpdateQueues.delete(projectId);
    }
  }
};

const makeJob = (kind: JobKind): RenderJob => ({
  kind,
  status: 'idle',
  startedAt: null,
  finishedAt: null,
  error: null,
});

const toSafeSlug = (value: string) => {
  const normalized = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  return normalized.slice(0, 80).replace(/-+$/g, '') || 'untitled-song';
};

export const getProjectDir = (projectId: string) => {
  assertProjectId(projectId);
  return path.join(storageRoot, projectId);
};

export const getProjectPublicDir = (projectId: string) => {
  assertProjectId(projectId);
  return path.join(publicRuntimeRoot, projectId);
};

export const getProjectPublicAssetsDir = (projectId: string) => path.join(getProjectPublicDir(projectId), 'assets');
export const getProjectFile = (projectId: string) => path.join(getProjectDir(projectId), projectFileName);
export const getAssetsDir = (projectId: string) => path.join(getProjectDir(projectId), 'assets');
export const getDataDir = (projectId: string) => path.join(getProjectDir(projectId), 'data');
export const getRendersDir = (projectId: string) => path.join(getProjectDir(projectId), 'renders');

export const getPreviewOutputPath = (projectId: string) => path.join(getRendersDir(projectId), PREVIEW_OUT_NAME);
export const getFinalOutputPath = (projectId: string) => path.join(getRendersDir(projectId), FINAL_OUT_NAME);

export const getRelativePublicArtifactPath = (projectId: string, fileName: string) => {
  assertProjectId(projectId);
  assertSafeFileName(fileName);
  return `/runtime/projects/${projectId}/${fileName}`;
};

export const getRelativePublicAssetPath = (projectId: string, fileName: string) => {
  assertProjectId(projectId);
  assertSafeFileName(fileName);
  return `/runtime/projects/${projectId}/assets/${fileName}`;
};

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
export const removeProjectScaffolding = async (projectId: string) => {
  await Promise.all([removeDirectory(getProjectDir(projectId)), removeDirectory(getProjectPublicDir(projectId))]);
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
  if (!isProjectId(projectId)) {
    return null;
  }

  const file = getProjectFile(projectId);
  if (!(await fileExists(file))) {
    return null;
  }

  const project = await readJson<ProjectRecord>(file);
  if (project.id !== projectId) {
    throw new Error(`Project data ID does not match its directory: ${projectId}`);
  }

  return project;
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
  const projectIds = await listDirectories(storageRoot);
  const projects = await Promise.all(projectIds.map((projectId) => readProject(projectId)));

  return projects
    .filter((project): project is ProjectRecord => project !== null)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
};

export const updateProject = async (projectId: string, updater: (current: ProjectRecord) => ProjectRecord | Promise<ProjectRecord>) => {
  assertProjectId(projectId);

  return withSerializedProjectUpdate(projectId, async () => {
    const current = await readProject(projectId);
    if (!current) {
      throw new Error(`Project not found: ${projectId}`);
    }

    const next = await updater(current);
    if (next.id !== projectId) {
      throw new Error('A project update cannot change its ID.');
    }

    return writeProject(next);
  });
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
  const timestamp = new Date().toISOString();

  return updateProject(projectId, (project) => ({
    ...project,
    status: status === 'failed' ? 'failed' : status === 'completed' ? project.status : 'processing',
    jobs: {
      ...project.jobs,
      [kind]: {
        ...project.jobs[kind],
        status,
        error,
        startedAt: status === 'queued' ? null : status === 'running' ? timestamp : project.jobs[kind].startedAt,
        finishedAt: status === 'completed' || status === 'failed' ? timestamp : null,
      },
    },
  }));
};

export const markProjectJobQueued = async (projectId: string, kind: JobKind) => {
  let didQueue = false;
  const otherKind: JobKind = kind === 'preview' ? 'final' : 'preview';
  const project = await updateProject(projectId, (current) => {
    if (current.jobs[kind].status === 'queued' || current.jobs[kind].status === 'running') {
      return current;
    }

    if (current.jobs[otherKind].status === 'queued' || current.jobs[otherKind].status === 'running') {
      throw new Error(`${otherKind === 'preview' ? 'Preview' : 'Final'} render already in progress for this project.`);
    }

    didQueue = true;
    return {
      ...current,
      status: 'processing',
      jobs: {
        ...current.jobs,
        [kind]: {
          ...current.jobs[kind],
          status: 'queued',
          error: null,
          startedAt: null,
          finishedAt: null,
        },
      },
    };
  });

  return { didQueue, project };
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
  if (!fileName || !isSafeFileName(fileName)) {
    return null;
  }

  return path.join(getAssetsDir(projectId), fileName);
};

export const getDataPath = (projectId: string, fileName: string | null) => {
  if (!fileName || !isSafeFileName(fileName)) {
    return null;
  }

  return path.join(getDataDir(projectId), fileName);
};

export const copyArtifactToPublic = async (projectId: string, sourcePath: string, targetFileName: string) => {
  assertSafeFileName(targetFileName);
  await ensureProjectScaffolding(projectId);
  const target = path.join(getProjectPublicDir(projectId), targetFileName);
  await fs.copyFile(sourcePath, target);
};

export const getProjectDisplayTitle = (project: Pick<ProjectRecord, 'title' | 'id'>) => {
  return project.title || `${APP_NAME} Project ${project.id}`;
};
