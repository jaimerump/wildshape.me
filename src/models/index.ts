/**
 * Domain model type definitions for Wildshape.me
 * Based on D&D 5e (2024 edition)
 */

/**
 * D&D edition
 */
export type Edition = '2024' | '2014';

/**
 * Creature size categories
 */
export type Size =
  | 'Tiny'
  | 'Small'
  | 'Medium'
  | 'Large'
  | 'Huge'
  | 'Gargantuan';

/**
 * Beast body type categories
 */
export type BodyType =
  | 'unassigned'
  | 'bird'
  | 'fish'
  | 'insect'
  | 'lizard'
  | 'octopus'
  | 'primate'
  | 'quadruped'
  | 'snake';

/**
 * Equipment type categories
 */
export type EquipmentType =
  | 'armor'
  | 'shield'
  | 'ring'
  | 'weapon'
  | 'clothing'
  | 'other';

/**
 * Ability score names
 */
export type AbilityName =
  | 'strength'
  | 'dexterity'
  | 'constitution'
  | 'intelligence'
  | 'wisdom'
  | 'charisma';

/**
 * Skill proficiency levels
 */
export type ProficiencyLevel = 'proficient' | 'expertise';

/**
 * Action types
 */
export type ActionType = 'Action' | 'Bonus Action' | 'Reaction' | 'Free Action';

/**
 * Attack types
 */
export type AttackType = 'Melee' | 'Ranged';

/**
 * How usable a class feature is while the druid is wildshaped:
 * - 'always': usable in beast form (the default when unset)
 * - 'never': unusable while wildshaped (e.g. requires speaking, or grants
 *   proficiencies irrelevant in beast form)
 * - 'requiresBeastSpells': unusable until the Beast Spells feature is available
 *   (requires casting a spell or using a Magic action)
 */
export type WildshapeUsability = 'always' | 'never' | 'requiresBeastSpells';

/**
 * Creature senses
 */
export interface Senses {
  darkvision?: number;
  blindsight?: number;
  tremorsense?: number;
  truesight?: number;
}

/**
 * Movement speeds (all in feet)
 */
export interface Movement {
  walking: number;
  swimming?: number;
  flying?: number;
  climbing?: number;
  burrowing?: number;
}

/**
 * How far a creature can jump, in feet. Running jumps require a running start
 * of at least 10 feet; standing jumps do not.
 */
export interface JumpDistances {
  runningLongJump: number;
  standingLongJump: number;
  runningHighJump: number;
  standingHighJump: number;
}

/**
 * Skill proficiency
 */
export interface SkillProficiency {
  skill: string;
  proficiencyLevel: ProficiencyLevel;
}

/**
 * Equipment (weapons, armor, magical items, etc.)
 */
export interface Equipment {
  name: string;
  description: string;
  type: EquipmentType;
  minSize: Size;
  maxSize: Size;
}

/**
 * Creature trait variants (discriminated union by source)
 */
export interface SpeciesTrait {
  source: 'species';
  name: string;
  description: string;
}

export type DynamicValue =
  | { type: 'abilityModifier'; ability: AbilityName }
  | { type: 'proficiencyBonus' };

export interface TraitModification {
  targetType: 'druid' | 'action' | 'trait' | 'savingThrow' | 'skill';
  targetName?: string;
  field: string;
  operation?:
    | 'replace'
    | 'add'
    | 'addToArray'
    | 'max'
    | 'addDie'
    | 'subtractDie';
  value: string | number | boolean | DynamicValue;
  onlyWhileWildshaped?: boolean;
}

export interface ClassTrait {
  source: 'class';
  name: string;
  description: string;
  className: string;
  levelRequirement: number;
  subclass?: string;
  modifies?: TraitModification[];
  choiceGroupKey?: string;
  choiceLabel?: string;
  wildshapeUsability?: WildshapeUsability;
}

export interface FeatTrait {
  source: 'feat';
  name: string;
  description: string;
  modifies?: TraitModification[];
}

export interface SpellTrait {
  source: 'spell';
  name: string;
  description: string;
  modifies?: TraitModification[];
}

export interface EquipmentTrait {
  source: 'equipment';
  name: string;
  description: string;
  equipmentName: string;
}

export type Trait =
  | SpeciesTrait
  | ClassTrait
  | FeatTrait
  | SpellTrait
  | EquipmentTrait;

/**
 * Base properties shared by all action variants
 */
/**
 * A saving throw DC set by a creature's own ability. The DC is
 * `8 + proficiency bonus + the highest modifier among abilityOptions`.
 * Multiple options model feats that let the user pick which ability sets the DC
 * (e.g. the telekinetic feats use the highest of Int/Wis/Cha).
 */
export interface SaveDc {
  abilityOptions: AbilityName[];
}

interface BaseAction {
  name: string;
  actionType: ActionType;
  description: string;
  attackType?: AttackType;
  toHitBonus?: number;
  reach?: number;
  range?: string;
  targets?: number;
  damage?: string;
  damageType?: string;
  alternativeDamageTypes?: string[];
  additionalEffects?: string;
  saveDc?: SaveDc;
}

/**
 * Creature action variants (discriminated union by source)
 */
export interface SpeciesAction extends BaseAction {
  source: 'species';
}

export interface ClassAction extends BaseAction {
  source: 'class';
  className: string;
  levelRequirement: number;
  subclass?: string;
  wildshapeUsability?: WildshapeUsability;
}

export interface FeatAction extends BaseAction {
  source: 'feat';
}

export interface EquipmentAction extends BaseAction {
  source: 'equipment';
  equipmentName: string;
}

export type Action = SpeciesAction | ClassAction | FeatAction | EquipmentAction;

/**
 * Base creature interface
 */
export interface Creature {
  name: string;
  edition: Edition;
  size: Size;

  // Ability scores
  strength: number;
  dexterity: number;
  constitution: number;
  intelligence: number;
  wisdom: number;
  charisma: number;

  // Combat stats
  armorClass: number;
  hitPoints: number;
  hitDice: string;

  // Speeds
  movement: Movement;

  // Senses
  senses: Senses;
  passivePerception: number;

  // Languages
  languages: string[];

  // Proficiencies
  savingThrowProficiencies: AbilityName[];
  skillProficiencies: SkillProficiency[];

  // Abilities
  traits: Trait[];
  actions: Action[];
}

/**
 * Beast creature (animals that can be Wild Shaped into)
 */
export interface Beast extends Creature {
  challengeRating: number;
  bodyType: BodyType;

  /**
   * Jump distances hard-set by a trait, replacing the calculated value.
   * The frog's Standing Leap sets all four; the lion's Running Leap sets
   * only its running long jump.
   */
  jumpOverrides?: Partial<JumpDistances>;

  /**
   * Size used in place of the beast's actual size when calculating carrying
   * capacity, per traits like the mule's Beast of Burden.
   */
  carryingCapacitySize?: Size;
}

/**
 * Druid circles available in the 2024 edition
 */
export type DruidCircle2024 =
  | 'Circle of the Moon'
  | 'Circle of the Land'
  | 'Circle of the Sea'
  | 'Circle of the Stars';

/**
 * Druid circles available in the 2014 edition
 */
export type DruidCircle2014 =
  | 'Circle of the Land'
  | 'Circle of the Moon'
  | 'Circle of Dreams'
  | 'Circle of the Shepherd'
  | 'Circle of Spores'
  | 'Circle of the Stars'
  | 'Circle of Wildfire';

/**
 * Druid circle (subclass) — union of all editions plus null (none selected)
 */
export type DruidCircle = DruidCircle2024 | DruidCircle2014 | null;

/**
 * Runtime-accessible list of druid circles per edition, for use in dropdowns
 */
export const DRUID_CIRCLES: Record<Edition, DruidCircle[]> = {
  '2024': [
    'Circle of the Moon',
    'Circle of the Land',
    'Circle of the Sea',
    'Circle of the Stars',
  ],
  '2014': [
    'Circle of the Land',
    'Circle of the Moon',
    'Circle of Dreams',
    'Circle of the Shepherd',
    'Circle of Spores',
    'Circle of the Stars',
    'Circle of Wildfire',
  ],
};

/**
 * Druid character
 */
export interface Druid extends Creature {
  id: string;
  totalCharacterLevel: number;
  druidLevel: number;
  druidCircle: DruidCircle;
  otherClassLevels?: Record<string, number>;
  equipment: Equipment[];
}

/**
 * Wildshaped druid (hybrid stats when transformed into a beast)
 * Follows 2024 D&D 5e Wild Shape rules
 */
export interface WildshapedDruid extends Creature {
  // Source references
  sourceDruid: Druid;
  sourceBeast: Beast;

  // Wild Shape specific
  temporaryHitPoints: number;

  // Computed final bonuses (after merging druid/beast)
  savingThrowBonuses: Record<AbilityName, number>;
  skillBonuses: Record<string, number>;

  // Flat bonuses to initiative granted by feats/class features (e.g. Alert)
  initiativeBonuses?: number[];

  // Multiplier applied to jump distances by spells (e.g. Jump). Defaults to 1.
  jumpMultiplier?: number;

  // Multiplier applied to carrying capacity by spells (e.g. Enhance Ability:
  // Bull's Strength). Defaults to 1.
  carryingCapacityMultiplier?: number;

  // Retained druid properties
  totalCharacterLevel: number;
  druidLevel: number;
  druidCircle: DruidCircle;
  otherClassLevels?: Record<string, number>;
}

/**
 * Wild Shape eligibility result
 */
export interface WildShapeEligibility {
  canTransform: boolean;
  reason?: string;
}

/**
 * A D&D class definition with leveled feature progression.
 * Class features for subclasses are stored flat in traits/actions,
 * distinguished by the subclass field on each ClassTrait/ClassAction.
 */
export interface DnDClass {
  name: string;
  edition: Edition;
  /** The first level at which subclass features become accessible */
  subclassUnlockLevel: number;
  traits: ClassTrait[];
  actions: ClassAction[];
}

/**
 * An ability-score prerequisite for a feat. Satisfied if ANY of the listed
 * abilities meets minScore (e.g. "Strength or Constitution 13+" is
 * `{ abilities: ['strength', 'constitution'], minScore: 13 }`). A feat with
 * multiple prerequisites requires all of them to be satisfied.
 */
export interface AbilityPrerequisite {
  abilities: AbilityName[];
  minScore: number;
}

/**
 * A feat. Only the clauses that interact with Wild Shape are modeled:
 * stat-modifying clauses live on feat traits' `modifies`, passive benefits
 * usable in beast form are traits, and active abilities are actions.
 */
export interface Feat {
  name: string;
  edition: Edition;
  /** Minimum druid level required to select this feat */
  levelRequirement: number;
  abilityPrerequisites?: AbilityPrerequisite[];
  traits: FeatTrait[];
  actions: FeatAction[];
}

/**
 * A spell a druid can concentrate on while wildshaped. Only the clauses that
 * interact with Wild Shape are modeled: stat-modifying clauses live on spell
 * traits' `modifies`, and clauses with no modeled stat (e.g. damage
 * resistances) are shown as descriptive traits.
 */
export interface Spell {
  name: string;
  edition: Edition;
  /** The spell's level (1–9), shown as info; selection is not gated by it. */
  spellLevel: number;
  traits: SpellTrait[];
}
