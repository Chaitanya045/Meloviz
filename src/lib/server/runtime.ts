import path from 'node:path';

import { fileExists } from './fs';

const projectPythonPath = () =>
  process.platform === 'win32'
    ? path.join(process.cwd(), '.venv', 'Scripts', 'python.exe')
    : path.join(process.cwd(), '.venv', 'bin', 'python');

export const resolvePythonExecutable = async () => {
  const configuredPython = process.env.MELOVIZ_PYTHON?.trim();
  if (configuredPython) {
    return configuredPython;
  }

  const localPython = projectPythonPath();
  return (await fileExists(localPython)) ? localPython : 'python3';
};
