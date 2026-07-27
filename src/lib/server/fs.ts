import { randomUUID } from 'node:crypto';
import { promises as fs } from 'node:fs';
import path from 'node:path';

const hasErrorCode = (error: unknown, code: string): error is NodeJS.ErrnoException => {
  return error instanceof Error && 'code' in error && error.code === code;
};

export const ensureDir = async (target: string) => {
  await fs.mkdir(target, { recursive: true });
};

export const fileExists = async (target: string) => {
  try {
    await fs.access(target);
    return true;
  } catch (error) {
    if (hasErrorCode(error, 'ENOENT')) {
      return false;
    }

    throw error;
  }
};

export const readJson = async <T>(target: string): Promise<T> => {
  const content = await fs.readFile(target, 'utf8');
  return JSON.parse(content) as T;
};

export const writeJson = async (target: string, data: unknown) => {
  await ensureDir(path.dirname(target));
  const temporaryFile = `${target}.${process.pid}.${randomUUID()}.tmp`;

  try {
    await fs.writeFile(temporaryFile, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
    await fs.rename(temporaryFile, target);
  } finally {
    await fs.rm(temporaryFile, { force: true });
  }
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
  await fs.rm(target, { force: true });
};

export const removeDirectory = async (target: string) => {
  await fs.rm(target, { force: true, recursive: true });
};

export const listDirectories = async (target: string) => {
  await ensureDir(target);
  const entries = await fs.readdir(target, { withFileTypes: true });
  return entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);
};
