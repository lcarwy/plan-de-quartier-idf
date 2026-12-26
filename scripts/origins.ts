// 把 data/origines.json 里的站名由来写进每站的 JSON。
// build-data.ts 会自动调用；只改了文字时，单独运行 `npm run origins`，不用重新下载数据。
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { Origin, StationIndex, StationPlan } from '../src/domain/types.ts';

const ROOT = join(import.meta.dirname, '..');
const DATA = join(ROOT, 'public/data');

export type Origins = Record<string, Origin & { name: string }>;

export async function readOrigins(): Promise<Origins> {
  return JSON.parse(await readFile(join(ROOT, 'data/origines.json'), 'utf8')) as Origins;
}

/** 车站改名后旧的解释就不对了，所以站名一致才返回 */
export function originOf(
  station: { id: number; name: string },
  origins: Origins,
): Origin | undefined {
  const entry = origins[station.id];
  return entry?.name === station.name ? { text: entry.text, source: entry.source } : undefined;
}

if (import.meta.main) {
  const origins = await readOrigins();
  const { stations } = JSON.parse(
    await readFile(join(DATA, 'stations.json'), 'utf8'),
  ) as StationIndex;
  let count = 0;
  for (const station of stations) {
    const file = join(DATA, `plans/${station.id}.json`);
    const { origin: _, id, ...rest } = JSON.parse(await readFile(file, 'utf8')) as StationPlan;
    const origin = originOf(station, origins);
    if (origin) count++;
    await writeFile(file, JSON.stringify({ id, ...(origin && { origin }), ...rest }));
  }
  console.log(`${count} / ${stations.length} stations avec l’origine du nom`);
}
