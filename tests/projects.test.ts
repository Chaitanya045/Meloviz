import assert from 'node:assert/strict';
import test from 'node:test';

import {
  createEmptyProject,
  getProjectDir,
  markProjectJobQueued,
  readProject,
  removeProjectScaffolding,
} from '../src/lib/server/projects';


test('rejects project IDs that can escape the storage root', async () => {
  assert.equal(await readProject('../outside'), null);
  assert.throws(() => getProjectDir('../outside'), /Invalid project ID/);
});

test('queues a project job only once under concurrent requests', async (t) => {
  const project = await createEmptyProject({
    title: 'Persistence Contract Test',
    lyricsStyle: 'apple',
    backgroundMode: 'aceternity',
    animatedPreset: 'aceternity',
  });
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
