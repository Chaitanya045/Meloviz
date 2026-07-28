import assert from 'node:assert/strict';
import test from 'node:test';

import {
  copyArtifactToPublic,
  createEmptyProject,
  getAssetPath,
  getPreviewOutputPath,
  getProjectDir,
  getRelativePublicArtifactPath,
  listProjects,
  markProjectJobQueued,
  readProject,
  removeProjectScaffolding,
  setJobState,
  setProjectLyricData,
  setRenderArtifact,
} from '../src/lib/server/projects';
import { fileExists, writeBuffer } from '../src/lib/server/fs';
import { uploadProjectAssets } from '../src/lib/server/upload-project-assets';

const createTestProject = async (title: string) =>
  createEmptyProject({
    title,
    lyricsStyle: 'apple',
    backgroundMode: 'aceternity',
    animatedPreset: 'aceternity',
  });


test('rejects project IDs that can escape the storage root', async () => {
  assert.equal(await readProject('../outside'), null);
  assert.throws(() => getProjectDir('../outside'), /Invalid project ID/);
});

test('queues a project job only once under concurrent requests', async (t) => {
  const project = await createTestProject('Persistence Contract Test');
  t.after(async () => removeProjectScaffolding(project.id));

  const transitions = await Promise.all([
    markProjectJobQueued(project.id, 'preview'),
    markProjectJobQueued(project.id, 'preview'),
  ]);

  assert.equal(
    transitions.filter((transition) => transition.didQueue).length,
    1,
    'only one request may transition an idle job to queued'
  );
  assert.equal((await readProject(project.id))?.jobs.preview.status, 'queued');
});

test('persists uploaded assets with safe names and lists the project', async (t) => {
  const project = await createTestProject('Asset Upload Test');
  t.after(async () => removeProjectScaffolding(project.id));

  const updated = await uploadProjectAssets({
    projectId: project.id,
    audioFile: new File([Buffer.from('audio')], 'My Demo Track.WAV'),
    lyricsFile: new File([Buffer.from('hello world')], 'Lyric Sheet.TXT'),
    backgroundFile: null,
    backgroundMode: 'aceternity',
  });

  assert.equal(updated.assets.audioFileName, 'my-demo-track.wav');
  assert.equal(updated.assets.lyricsFileName, 'lyric-sheet.txt');
  assert.equal(updated.hasLyricsFile, true);
  assert.equal(updated.lyricsSource, 'uploaded');
  assert.equal(await fileExists(getAssetPath(project.id, 'my-demo-track.wav')!), true);
  assert.equal((await listProjects()).some((candidate) => candidate.id === project.id), true);
});

test('prevents preview and final jobs from running together', async (t) => {
  const project = await createTestProject('Exclusive Render Test');
  t.after(async () => removeProjectScaffolding(project.id));

  await markProjectJobQueued(project.id, 'preview');
  await assert.rejects(() => markProjectJobQueued(project.id, 'final'), /Preview render already in progress/);

  await setJobState(project.id, 'preview', 'failed', 'Expected test failure');
  const finalTransition = await markProjectJobQueued(project.id, 'final');
  assert.equal(finalTransition.didQueue, true);
  assert.equal(finalTransition.project.jobs.final.status, 'queued');
});

test('records generated lyrics and a completed preview artifact', async (t) => {
  const project = await createTestProject('Completed Preview Test');
  t.after(async () => removeProjectScaffolding(project.id));

  const lyricData = {
    title: project.title,
    audioFileName: 'track.wav',
    fps: 30,
    durationInFrames: 60,
    durationInSeconds: 2,
    lines: [
      {
        text: 'Hello world',
        group: 0,
        confidence: 1,
        start: 0,
        end: 1,
        startFrame: 0,
        endFrame: 30,
        words: [
          { text: 'Hello', start: 0, end: 0.5, startFrame: 0, endFrame: 15 },
          { text: 'world', start: 0.5, end: 1, startFrame: 15, endFrame: 30 },
        ],
      },
    ],
  };

  const ready = await setProjectLyricData(project.id, lyricData, 'transcribed');
  assert.equal(ready.status, 'ready');
  assert.equal(ready.lyricData?.lines[0]?.words.length, 2);

  await setJobState(project.id, 'preview', 'running');
  const renderPath = getPreviewOutputPath(project.id);
  await writeBuffer(renderPath, Buffer.from('fake video'));
  await copyArtifactToPublic(project.id, renderPath, 'preview.mp4');
  const completed = await setRenderArtifact(project.id, 'preview', 'preview.mp4');

  assert.equal(completed.status, 'completed');
  assert.equal(completed.jobs.preview.status, 'completed');
  assert.equal(completed.preview.relativePath, getRelativePublicArtifactPath(project.id, 'preview.mp4'));
});
