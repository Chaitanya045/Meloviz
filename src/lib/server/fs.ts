import path from 'node:path';
import { promises as fs } from 'node:fs';

const root = process.cwd();
const scopedJoin = (...segments: string[]) => path.join(/* turbopackIgnore: true */ root, ...segments);

export const resolveFromRoot = (...segments: string[]) => scopedJoin(...segments);

export const ensureDir = async (target: string) => {
  await fs.mkdir(target, {recursive: true});
};

export const fileExists = async (target: string) => {
  try {
    await fs.access(target);
    return true;
  } catch {
    return false;
  }
};

export const readJson = async <T>(target: string): Promise<T> => {
  const content = await fs.readFile(target, 'utf8');
  return JSON.parse(content) as T;
};

export const writeJson = async (target: string, data: unknown) => {
  await ensureDir(path.dirname(target));
  await fs.writeFile(target, JSON.stringify(data, null, 2));
};

export const copyInto = async (source: string, target: string) => {
  await ensureDir(path.dirname(target));
  await fs.copyFile(source, target);
};

export const writeBuffer = async (target: string, buffer: Buffer) => {
  await ensureDir(path.dirname(target));
  await fs.writeFile(target, buffer);
};

export const removeFile = async (target: string) => {
  try {
    await fs.unlink(target);
  } catch {
    // Ignore missing files.
  }
};

export const listDirectories = async (target: string) => {
  await ensureDir(target);
  const entries = await fs.readdir(target, {withFileTypes: true});
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
};
