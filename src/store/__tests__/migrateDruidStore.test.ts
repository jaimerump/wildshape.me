import { describe, it, expect } from '@jest/globals';
import { migrateDruidStorage, recordFromDefaults } from '../migrateDruidStore';

describe('migrateDruidStorage', () => {
  it('wraps a legacy (version 0) flat druid state into a single-druid multi-druid shape', () => {
    const legacy = {
      edition: '2014',
      druidLevel: 5,
      druidCircle: 'Circle of the Moon',
      strength: 14,
      dexterity: 12,
      constitution: 13,
      intelligence: 8,
      wisdom: 16,
      charisma: 10,
      savingThrowProficiencies: ['intelligence', 'wisdom'],
      savingThrowOverrides: {},
      skillProficiencies: [{ skill: 'Nature', proficiencyLevel: 'proficient' }],
      skillOverrides: {},
      traitChoices: { someGroup: 'Choice A' },
    };

    const migrated = migrateDruidStorage(legacy, 0);

    expect(migrated.name).toBe('My Druid');
    expect(migrated.edition).toBe('2014');
    expect(migrated.druidLevel).toBe(5);
    expect(migrated.druidCircle).toBe('Circle of the Moon');
    expect(migrated.strength).toBe(14);
    expect(migrated.wisdom).toBe(16);
    expect(migrated.skillProficiencies).toEqual([
      { skill: 'Nature', proficiencyLevel: 'proficient' },
    ]);
    expect(migrated.traitChoices).toEqual({ someGroup: 'Choice A' });

    expect(migrated.druidOrder).toEqual([migrated.id]);
    expect(migrated.activeDruidId).toBe(migrated.id);
    expect(Object.keys(migrated.druids)).toEqual([migrated.id]);
    expect(migrated.druids[migrated.id]).toMatchObject({
      name: 'My Druid',
      edition: '2014',
      druidLevel: 5,
    });
  });

  it('falls back to store defaults when persisted state is missing or empty', () => {
    const migrated = migrateDruidStorage(undefined, 0);

    expect(migrated.name).toBe('My Druid');
    expect(migrated.edition).toBe('2024');
    expect(migrated.druidLevel).toBe(2);
    expect(migrated.druidCircle).toBeNull();
    expect(migrated.strength).toBe(10);
  });

  it('preserves content when already at version 2', () => {
    const record = recordFromDefaults('Already Migrated');
    const alreadyMigrated = {
      ...record,
      druids: { [record.id]: record },
      druidOrder: [record.id],
      activeDruidId: record.id,
    };

    expect(migrateDruidStorage(alreadyMigrated, 2)).toStrictEqual(
      alreadyMigrated
    );
  });

  it('adds a feats array to version 1 records that lack one', () => {
    const record = recordFromDefaults('No Feats Yet');
    // Simulate a v1 record persisted before the feats field existed
    const { feats: _omitted, ...recordWithoutFeats } = record;
    const v1State = {
      ...recordWithoutFeats,
      druids: { [record.id]: recordWithoutFeats },
      druidOrder: [record.id],
      activeDruidId: record.id,
    };

    const migrated = migrateDruidStorage(v1State, 1);

    expect(migrated.feats).toEqual([]);
    expect(migrated.druids[record.id].feats).toEqual([]);
  });

  it('adds a spells array to version 2 records that lack one', () => {
    const record = recordFromDefaults('No Spells Yet');
    // Simulate a v2 record persisted before the spells field existed
    const { spells: _omitted, ...recordWithoutSpells } = record;
    const v2State = {
      ...recordWithoutSpells,
      druids: { [record.id]: recordWithoutSpells },
      druidOrder: [record.id],
      activeDruidId: record.id,
    };

    const migrated = migrateDruidStorage(v2State, 2);

    expect(migrated.spells).toEqual([]);
    expect(migrated.druids[record.id].spells).toEqual([]);
  });
});

describe('recordFromDefaults', () => {
  it('produces a druid record with default stats and a unique id', () => {
    const a = recordFromDefaults('Alice');
    const b = recordFromDefaults('Bob');

    expect(a.name).toBe('Alice');
    expect(a.edition).toBe('2024');
    expect(a.druidLevel).toBe(2);
    expect(a.druidCircle).toBeNull();
    expect(a.strength).toBe(10);
    expect(a.savingThrowProficiencies).toEqual(['intelligence', 'wisdom']);
    expect(a.id).not.toBe(b.id);
  });
});
