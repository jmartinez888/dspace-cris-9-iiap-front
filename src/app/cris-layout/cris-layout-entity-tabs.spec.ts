import { CrisLayoutTab } from '../core/layout/models/tab.model';
import {
  applyEntityTabRules,
  getEmptyTabMessageKey,
} from './cris-layout-entity-tabs';

function tab(shortname: string, withRows = true, leading = false): CrisLayoutTab {
  const t = new CrisLayoutTab();
  t.shortname = shortname;
  t.leading = leading;
  t.rows = withRows ? [{ style: null, cells: [] } as any] : [];
  return t;
}

const shortnames = (tabs: CrisLayoutTab[]) => tabs.map((t) => t.shortname);

describe('applyEntityTabRules', () => {

  it('should return the tabs unchanged for an entity type without rules', () => {
    const tabs = [tab('details'), tab('projects')];
    expect(applyEntityTabRules('Funding', tabs)).toBe(tabs);
  });

  it('should return an empty list when there are no tabs and no rules', () => {
    expect(applyEntityTabRules('Funding', undefined)).toEqual([]);
  });

  it('should add the missing required tabs of an OrgUnit as placeholders, in order', () => {
    const result = applyEntityTabRules('OrgUnit', [tab('publications'), tab('maininformation', true, true)]);
    expect(shortnames(result)).toEqual(['maininformation', 'organizations', 'projects', 'publications', 'people']);
    const placeholder = result.find((t) => t.shortname === 'organizations');
    expect((placeholder as any).isDummy).toBeTrue();
    expect(placeholder.id).toBe(9901);
    expect(placeholder.header).toBe('Dependencias');
    expect(placeholder.rows).toEqual([]);
    expect((result.find((t) => t.shortname === 'publications') as any).isDummy).toBeUndefined();
  });

  it('should hide, normalise and deduplicate the tabs of a Person, keeping the one with content', () => {
    const empty = tab('publications', false);
    const aliased = tab('p_pubs', true);
    const result = applyEntityTabRules('Person', [tab('details', true, true), tab('otherinfo'), tab('indicators'), empty, aliased]);
    expect(shortnames(result)).toEqual(['details', 'publications', 'projects', 'patents', 'orgunits']);
    expect(result[1]).toBe(aliased);
  });

  it('should put tabs that are not in the order list last, keeping the Project fundings tab after orgunits', () => {
    const result = applyEntityTabRules('Project', [tab('custom'), tab('fundings'), tab('maininformation', true, true)]);
    expect(shortnames(result)).toEqual(['maininformation', 'publications', 'orgunits', 'fundings', 'custom']);
  });

  it('should change nothing when applied twice', () => {
    const once = applyEntityTabRules('Person', [tab('details', true, true), tab('p_projs')]);
    const twice = applyEntityTabRules('Person', once);
    expect(shortnames(twice)).toEqual(shortnames(once));
    expect(twice.length).toBe(once.length);
  });
});

describe('getEmptyTabMessageKey', () => {

  it('should return the message key of a required tab', () => {
    expect(getEmptyTabMessageKey('Person', 'patents')).toBe('cris-layout.empty-tab.person.patents');
  });

  it('should return undefined for tabs or entity types without rules', () => {
    expect(getEmptyTabMessageKey('Project', 'fundings')).toBeUndefined();
    expect(getEmptyTabMessageKey('Funding', 'projects')).toBeUndefined();
    expect(getEmptyTabMessageKey(undefined, undefined)).toBeUndefined();
  });
});
