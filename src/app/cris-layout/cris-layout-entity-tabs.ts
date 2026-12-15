import { CrisLayoutTab } from '../core/layout/models/tab.model';

/**
 * A tab that must always be shown for an entity type, even when the REST API omits it
 * because it has no content for the item.
 */
export interface RequiredEntityTab {
  /** Shortname of the tab, as configured in the CRIS layout */
  shortname: string;
  /** Header shown when the tab is missing and a placeholder tab is created */
  header: string;
  /** Stable id for the placeholder tab (the REST API ids are positive, so these must not clash) */
  placeholderId: number;
  /** i18n key of the message shown when the tab has no content. Receives the item name as {{ name }} */
  emptyMessageKey: string;
}

/**
 * Tab rules of an entity type: which tabs are always shown, in which order, and how
 * custom shortnames are normalised.
 */
export interface EntityTabRules {
  /** Tabs always shown, even without content */
  required: RequiredEntityTab[];
  /** Order of the tabs by shortname; tabs not listed go last */
  order: string[];
  /** Shortnames that are never shown */
  hidden?: string[];
  /** Custom shortnames mapped to their standard equivalent */
  aliases?: Record<string, string>;
}

/**
 * Tab rules per entity type. An entity type that is not listed keeps the tabs exactly as the REST API returns them.
 */
export const ENTITY_TAB_RULES: Record<string, EntityTabRules> = {
  OrgUnit: {
    required: [
      { shortname: 'organizations', header: 'Dependencias', placeholderId: 9901, emptyMessageKey: 'cris-layout.empty-tab.orgunit.organizations' },
      { shortname: 'projects', header: 'Proyectos', placeholderId: 9902, emptyMessageKey: 'cris-layout.empty-tab.orgunit.projects' },
      { shortname: 'publications', header: 'Publicaciones', placeholderId: 9903, emptyMessageKey: 'cris-layout.empty-tab.orgunit.publications' },
      { shortname: 'people', header: 'Personas', placeholderId: 9904, emptyMessageKey: 'cris-layout.empty-tab.orgunit.people' },
    ],
    order: ['maininformation', 'organizations', 'projects', 'publications', 'people'],
  },
  Person: {
    required: [
      { shortname: 'publications', header: 'Publicaciones', placeholderId: 9911, emptyMessageKey: 'cris-layout.empty-tab.person.publications' },
      { shortname: 'projects', header: 'Proyectos', placeholderId: 9912, emptyMessageKey: 'cris-layout.empty-tab.person.projects' },
      { shortname: 'patents', header: 'Patentes', placeholderId: 9913, emptyMessageKey: 'cris-layout.empty-tab.person.patents' },
      { shortname: 'orgunits', header: 'Unidades Organizativas', placeholderId: 9914, emptyMessageKey: 'cris-layout.empty-tab.person.orgunits' },
    ],
    order: ['details', 'publications', 'projects', 'patents', 'orgunits'],
    hidden: ['otherinfo', 'indicators'],
    aliases: { p_pubs: 'publications', p_projs: 'projects', p_pats: 'patents', p_orgs: 'orgunits' },
  },
  Project: {
    required: [
      { shortname: 'publications', header: 'Publicaciones', placeholderId: 9921, emptyMessageKey: 'cris-layout.empty-tab.project.publications' },
      { shortname: 'orgunits', header: 'Unidades Organizativas', placeholderId: 9922, emptyMessageKey: 'cris-layout.empty-tab.project.orgunits' },
    ],
    order: ['maininformation', 'publications', 'orgunits', 'fundings'],
  },
};

const hasRows = (tab: CrisLayoutTab): boolean => tab.rows?.length > 0;

/**
 * Apply the tab rules of the item's entity type: drop hidden tabs, normalise aliased shortnames,
 * keep one tab per shortname (preferring the one with content), add a placeholder for each
 * required tab that is missing and sort them. Running it again on its own result changes nothing.
 *
 * @param entityType the entity type of the item
 * @param tabs the tabs returned by the REST API
 */
export function applyEntityTabRules(entityType: string, tabs: CrisLayoutTab[]): CrisLayoutTab[] {
  const safeTabs = tabs || [];
  const rules = ENTITY_TAB_RULES[entityType];
  if (!rules) {
    return safeTabs;
  }

  const result: CrisLayoutTab[] = [];
  const indexByShortname = new Map<string, number>();
  safeTabs
    .filter((tab) => !rules.hidden?.includes(tab.shortname))
    .forEach((tab) => {
      if (rules.aliases?.[tab.shortname]) {
        tab.shortname = rules.aliases[tab.shortname];
      }
      const index = indexByShortname.get(tab.shortname);
      if (index === undefined) {
        indexByShortname.set(tab.shortname, result.length);
        result.push(tab);
      } else if (!hasRows(result[index]) && hasRows(tab)) {
        result[index] = tab;
      }
    });

  rules.required
    .filter((required) => !indexByShortname.has(required.shortname))
    .forEach((required) => result.push(createPlaceholderTab(entityType, required)));

  const position = (tab: CrisLayoutTab) => {
    const index = rules.order.indexOf(tab.shortname);
    return index > -1 ? index : rules.order.length;
  };
  return result.sort((a, b) => position(a) - position(b));
}

/**
 * The i18n key of the message to show when the given tab of an item has no content, if the tab is a required one.
 *
 * @param entityType the entity type of the item
 * @param shortname the shortname of the tab
 */
export function getEmptyTabMessageKey(entityType: string, shortname: string): string | undefined {
  return ENTITY_TAB_RULES[entityType]?.required.find((required) => required.shortname === shortname)?.emptyMessageKey;
}

function createPlaceholderTab(entityType: string, required: RequiredEntityTab): CrisLayoutTab {
  const tab = new CrisLayoutTab();
  tab.id = required.placeholderId;
  tab.shortname = required.shortname;
  tab.header = required.header;
  tab.entityType = entityType;
  tab.leading = false;
  tab.isActive = false;
  tab.children = [];
  tab.rows = [];
  (tab as any).isDummy = true;
  return tab;
}
