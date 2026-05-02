import { runProjectRenderJob } from '../src/lib/server/render-job';

const [, , projectId, kind] = process.argv;

if (!projectId || (kind !== 'preview' && kind !== 'final')) {
  throw new Error('Usage: npm run job -- <projectId> <preview|final>');
}

runProjectRenderJob(projectId, kind)
  .then(() => {
    process.exit(0);
  })
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
