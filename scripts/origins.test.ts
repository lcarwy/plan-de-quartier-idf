import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import type { StationIndex } from '../src/domain/types.ts';
import { originOf, readOrigins } from './origins.ts';

const { stations } = JSON.parse(
  await readFile(join(import.meta.dirname, '../public/data/stations.json'), 'utf8'),
) as StationIndex;
const origins = await readOrigins();

describe('data/origines.json', () => {
  it('décrit presque toutes les stations', () => {
    const covered = stations.filter((station) => originOf(station, origins));
    expect(covered.length / stations.length).toBeGreaterThan(0.9);
  });

  it('contient des textes courts, ponctués et sourcés', () => {
    const invalid = Object.entries(origins).filter(
      ([, { text, source }]) =>
        text.length < 30 ||
        text.length > 260 ||
        !/[.!?…]$/.test(text) ||
        /'| {2}/.test(text) ||
        !source,
    );
    expect(invalid).toEqual([]);
  });
});

describe('originOf', () => {
  const entry = { name: 'Nation', text: 'Texte.', source: 'Article' };

  it('renvoie le texte et sa source', () => {
    expect(originOf({ id: 1, name: 'Nation' }, { 1: entry })).toEqual({
      text: 'Texte.',
      source: 'Article',
    });
  });

  it('ignore une station renommée ou inconnue', () => {
    expect(originOf({ id: 1, name: 'Autre nom' }, { 1: entry })).toBeUndefined();
    expect(originOf({ id: 2, name: 'Nation' }, { 1: entry })).toBeUndefined();
  });
});
