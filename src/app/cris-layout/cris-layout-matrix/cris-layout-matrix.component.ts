
import {
  Component,
  Input,
} from '@angular/core';
import { TranslateModule } from '@ngx-translate/core';

import { DSONameService } from '../../core/breadcrumbs/dso-name.service';
import { CrisLayoutTab } from '../../core/layout/models/tab.model';
import { Item } from '../../core/shared/item.model';
import { getEmptyTabMessageKey } from '../cris-layout-entity-tabs';
import { CrisLayoutBoxContainerComponent } from './cris-layout-box-container/cris-layout-box-container.component';

@Component({
  selector: 'ds-cris-layout-matrix',
  templateUrl: './cris-layout-matrix.component.html',
  styleUrls: ['./cris-layout-matrix.component.scss'],
  imports: [
    CrisLayoutBoxContainerComponent,
    TranslateModule,
  ],
})
export class CrisLayoutMatrixComponent {

  /**
   * Tabs to render
   */
  @Input() tab: CrisLayoutTab;

  /**
   * Tabs to render
   */
  @Input() row;

  /**
   * Item that is being viewed
   */
  @Input() item: Item;

  /**
   * A boolean representing if to use an internal padding for the cells
   */
  @Input() showCellPadding = true;

  /**
   * The i18n key of the message shown when the tab has no content, if the tab is one of the
   * tabs always shown for the item's entity type (see ENTITY_TAB_RULES)
   */
  get emptyMessageKey(): string | undefined {
    return getEmptyTabMessageKey(this.item?.entityType, this.tab?.shortname);
  }

  /**
   * The item name in bold, HTML-escaped, for the empty tab message
   */
  get itemNameHtml(): string {
    return `<strong>${this.dsoNameService.getName(this.item, true)}</strong>`;
  }

  constructor(private dsoNameService: DSONameService) {
  }

  /**
   * Check if style contains 'col' or 'col-x'
   * @param style the style of the cell (a list of classes separated by space)
   */
  hasColClass(style) {
    return style?.split(' ').filter((c) => (c === 'col' || c.startsWith('col-'))).length > 0;
  }

  /**
   * Check if style contains 'row'
   * @param style the style of the row (a list of classes separated by space)
   */
  hasRowClass(style) {
    return style?.split(' ').filter((r) => (r === 'row')).length > 0;
  }

}
