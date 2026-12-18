import { defineMessage } from '../message';

/**
 * The messages of `@panneau/lists`, with their English text, which is also the default one. French
 * is in `../fr/lists.ts`.
 */
export const listsMessages = {
    /** The toast of a value changed in place, and its undo (decisions 0043 and 0063). */
    inlineSaved: defineMessage<{ item: string; field: string }>({
        id: 'panneau.lists.inlineSaved',
        defaultMessage: '“{item}”: {field} saved.',
    }),
    inlineUndone: defineMessage<{ item: string; field: string }>({
        id: 'panneau.lists.inlineUndone',
        defaultMessage: '“{item}”: {field} put back.',
    }),
    undo: defineMessage({ id: 'panneau.lists.undo', defaultMessage: 'Undo' }),
    list: defineMessage({ id: 'panneau.lists.list', defaultMessage: 'Items' }),
    search: defineMessage({ id: 'panneau.lists.search', defaultMessage: 'Search' }),
    searchPlaceholder: defineMessage({
        id: 'panneau.lists.searchPlaceholder',
        defaultMessage: 'Search…',
    }),
    filters: defineMessage({ id: 'panneau.lists.filters', defaultMessage: 'Filters' }),
    activeFilters: defineMessage({
        id: 'panneau.lists.activeFilters',
        defaultMessage: 'Active filters',
    }),
    removeFilter: defineMessage<{ filter: string }>({
        id: 'panneau.lists.removeFilter',
        defaultMessage: 'Remove the filter {filter}',
    }),
    searchChip: defineMessage<{ q: string }>({
        id: 'panneau.lists.searchChip',
        defaultMessage: 'Search: {q}',
    }),
    idsChip: defineMessage<{ count: number }>({
        id: 'panneau.lists.idsChip',
        defaultMessage: '{count, plural, one {# item} other {# items}}',
    }),
    clearFilters: defineMessage({ id: 'panneau.lists.clearFilters', defaultMessage: 'Clear all' }),
    any: defineMessage({ id: 'panneau.lists.any', defaultMessage: 'Any' }),
    from: defineMessage({ id: 'panneau.lists.from', defaultMessage: 'From' }),
    to: defineMessage({ id: 'panneau.lists.to', defaultMessage: 'To' }),
    moreFilters: defineMessage({ id: 'panneau.lists.moreFilters', defaultMessage: 'More filters' }),
    activeFilterCount: defineMessage<{ count: number }>({
        id: 'panneau.lists.activeFilterCount',
        defaultMessage: '{count, plural, one {# active} other {# active}}',
    }),
    clearFilter: defineMessage<{ filter: string }>({
        id: 'panneau.lists.clearFilter',
        defaultMessage: 'Clear the filter {filter}',
    }),
    columnFiltered: defineMessage<{ filters: string }>({
        id: 'panneau.lists.columnFiltered',
        defaultMessage: 'Filtered by {filters}',
    }),
    filtered: defineMessage({ id: 'panneau.lists.filtered', defaultMessage: 'Filtered' }),
    clearActiveFilters: defineMessage({
        id: 'panneau.lists.clearActiveFilters',
        defaultMessage: 'Clear filters',
    }),
    filtersDone: defineMessage({ id: 'panneau.lists.filtersDone', defaultMessage: 'Done' }),
    rangeFrom: defineMessage<{ start: string }>({
        id: 'panneau.lists.rangeFrom',
        defaultMessage: 'From {start}',
    }),
    rangeUntil: defineMessage<{ end: string }>({
        id: 'panneau.lists.rangeUntil',
        defaultMessage: 'Until {end}',
    }),
    dateRange: defineMessage<{ from: string; to: string }>({
        id: 'panneau.lists.dateRange',
        defaultMessage: '{from} – {to}',
    }),
    yes: defineMessage({ id: 'panneau.lists.yes', defaultMessage: 'Yes' }),
    no: defineMessage({ id: 'panneau.lists.no', defaultMessage: 'No' }),
    sortBy: defineMessage({ id: 'panneau.lists.sortBy', defaultMessage: 'Sort by' }),
    defaultSort: defineMessage({ id: 'panneau.lists.defaultSort', defaultMessage: 'Default' }),
    sortAscending: defineMessage<{ column: string }>({
        id: 'panneau.lists.sortAscending',
        defaultMessage: '{column}, ascending',
    }),
    sortDescending: defineMessage<{ column: string }>({
        id: 'panneau.lists.sortDescending',
        defaultMessage: '{column}, descending',
    }),
    sortedBy: defineMessage<{ sort: string }>({
        id: 'panneau.lists.sortedBy',
        defaultMessage: 'Sort by: {sort}',
    }),
    layout: defineMessage({ id: 'panneau.lists.layout', defaultMessage: 'Layout' }),
    layoutTable: defineMessage({ id: 'panneau.lists.layoutTable', defaultMessage: 'Table' }),
    layoutCards: defineMessage({ id: 'panneau.lists.layoutCards', defaultMessage: 'Cards' }),
    layoutGallery: defineMessage({ id: 'panneau.lists.layoutGallery', defaultMessage: 'Gallery' }),
    layoutCalendar: defineMessage({
        id: 'panneau.lists.layoutCalendar',
        defaultMessage: 'Calendar',
    }),
    previousMonth: defineMessage({
        id: 'panneau.lists.previousMonth',
        defaultMessage: 'Previous month',
    }),
    nextMonth: defineMessage({ id: 'panneau.lists.nextMonth', defaultMessage: 'Next month' }),
    thisMonth: defineMessage({ id: 'panneau.lists.thisMonth', defaultMessage: 'Today' }),
    calendarMore: defineMessage<{ shown: number; total: number }>({
        id: 'panneau.lists.calendarMore',
        defaultMessage:
            'The calendar shows {shown, number} of {total, plural, one {# item} other {# items}}. Filter the list to see the others.',
    }),
    calendarMoreUnknown: defineMessage<{ shown: number }>({
        id: 'panneau.lists.calendarMoreUnknown',
        defaultMessage:
            'The calendar shows the first {shown, plural, one {# item} other {# items}}. Filter the list to see the others.',
    }),
    calendarEmpty: defineMessage<{ month: string }>({
        id: 'panneau.lists.calendarEmpty',
        defaultMessage: 'No items in {month}',
    }),
    columns: defineMessage({ id: 'panneau.lists.columns', defaultMessage: 'Columns' }),
    moreOptions: defineMessage({ id: 'panneau.lists.moreOptions', defaultMessage: 'More options' }),
    moveColumnUp: defineMessage<{ column: string }>({
        id: 'panneau.lists.moveColumnUp',
        defaultMessage: 'Move {column} up',
    }),
    moveColumnDown: defineMessage<{ column: string }>({
        id: 'panneau.lists.moveColumnDown',
        defaultMessage: 'Move {column} down',
    }),
    resetColumns: defineMessage({
        id: 'panneau.lists.resetColumns',
        defaultMessage: 'Reset columns',
    }),
    cardMore: defineMessage<{ count: number }>({
        id: 'panneau.lists.cardMore',
        defaultMessage: '{count, plural, one {Show # more field} other {Show # more fields}}',
    }),
    cardLess: defineMessage({
        id: 'panneau.lists.cardLess',
        defaultMessage: 'Hide details',
    }),
    unpublishedItem: defineMessage({
        id: 'panneau.lists.unpublishedItem',
        defaultMessage: 'Not published',
    }),
    selectItem: defineMessage<{ item: string }>({
        id: 'panneau.lists.selectItem',
        defaultMessage: 'Select {item}',
    }),
    selectPage: defineMessage({
        id: 'panneau.lists.selectPage',
        defaultMessage: 'Select every item of the page',
    }),
    selectedCount: defineMessage<{ count: number }>({
        id: 'panneau.lists.selectedCount',
        defaultMessage: '{count, plural, one {# item selected} other {# items selected}}',
    }),
    selectAllMatching: defineMessage<{ total: number }>({
        id: 'panneau.lists.selectAllMatching',
        defaultMessage: 'Select all {total, plural, one {# item} other {# items}}',
    }),
    allMatchingSelected: defineMessage<{ total: number }>({
        id: 'panneau.lists.allMatchingSelected',
        defaultMessage:
            '{total, plural, one {The # item is selected} other {All # items are selected}}, on every page.',
    }),
    startSelection: defineMessage({
        id: 'panneau.lists.startSelection',
        defaultMessage: 'Select',
    }),
    endSelection: defineMessage({ id: 'panneau.lists.endSelection', defaultMessage: 'Done' }),
    clearSelection: defineMessage({
        id: 'panneau.lists.clearSelection',
        defaultMessage: 'Clear the selection',
    }),
    actions: defineMessage({ id: 'panneau.lists.actions', defaultMessage: 'Actions' }),
    actionOnItem: defineMessage<{ action: string; item: string }>({
        id: 'panneau.lists.actionOnItem',
        defaultMessage: '{action}: {item}',
    }),
    itemActions: defineMessage<{ item: string }>({
        id: 'panneau.lists.itemActions',
        defaultMessage: 'Actions for {item}',
    }),
    confirmTitle: defineMessage<{ action: string }>({
        id: 'panneau.lists.confirmTitle',
        defaultMessage: '{action}?',
    }),
    confirmMessage: defineMessage<{ count: number; action: string }>({
        id: 'panneau.lists.confirmMessage',
        defaultMessage: '“{action}” will apply to {count, plural, one {# item} other {# items}}.',
    }),
    /**
     * The title that confirms the built-in `delete`, with what it deletes: the item by its title,
     * or the count with the resource's labels (`subjectItem` and `subjectCount` of the actions).
     */
    confirmDeleteTitle: defineMessage<{ subject: string }>({
        id: 'panneau.lists.confirmDeleteTitle',
        defaultMessage: 'Delete {subject}?',
    }),
    /** What a confirmed action applies to, named: the item by its title, or the count of items. */
    confirmMessageFor: defineMessage<{ action: string; subject: string }>({
        id: 'panneau.lists.confirmMessageFor',
        defaultMessage: '“{action}” will apply to {subject}.',
    }),
    confirmSkipped: defineMessage<{ count: number }>({
        id: 'panneau.lists.confirmSkipped',
        defaultMessage:
            '{count, plural, one {# selected item doesn’t allow it and will be skipped.} other {# selected items don’t allow it and will be skipped.}}',
    }),
    confirmChecking: defineMessage({
        id: 'panneau.lists.confirmChecking',
        defaultMessage: 'Checking which items allow it…',
    }),
    /** The heading of the items a delete offers to delete with its items (decision 0137). */
    confirmRelatedDelete: defineMessage({
        id: 'panneau.lists.confirmRelatedDelete',
        defaultMessage: 'Also delete',
    }),
    /** The heading of the items an action offers to run on with its items (decision 0137). */
    confirmRelated: defineMessage<{ action: string }>({
        id: 'panneau.lists.confirmRelated',
        defaultMessage: 'Also apply “{action}” to',
    }),
    /** A group of related items, by its label and its count. */
    relatedGroup: defineMessage<{ label: string; count: number }>({
        id: 'panneau.lists.relatedGroup',
        defaultMessage: '{label} ({count, number})',
    }),
    /** The first titles of a group of related items, and how many more it holds. */
    relatedMore: defineMessage<{ titles: string; count: number }>({
        id: 'panneau.lists.relatedMore',
        defaultMessage: '{titles} and {count, plural, one {# more} other {# more}}',
    }),
    relatedTooMany: defineMessage({
        id: 'panneau.lists.relatedTooMany',
        defaultMessage: 'Too many to include here: handle them from their own list.',
    }),
    /** The button that lists the items of a group of related items, to uncheck some. */
    relatedChoose: defineMessage({
        id: 'panneau.lists.relatedChoose',
        defaultMessage: 'Choose items',
    }),
    /** A related item without a title, by its id. */
    relatedUntitled: defineMessage<{ id: string }>({
        id: 'panneau.lists.relatedUntitled',
        defaultMessage: 'Item {id}',
    }),
    relatedNotUndoable: defineMessage({
        id: 'panneau.lists.relatedNotUndoable',
        defaultMessage: 'They can’t be put back.',
    }),
    cancel: defineMessage({ id: 'panneau.lists.cancel', defaultMessage: 'Cancel' }),
    actionFailed: defineMessage<{ action: string }>({
        id: 'panneau.lists.actionFailed',
        defaultMessage: '“{action}” failed.',
    }),
    empty: defineMessage({ id: 'panneau.lists.empty', defaultMessage: 'No items yet.' }),
    secretValue: defineMessage({ id: 'panneau.lists.secretValue', defaultMessage: 'Hidden value' }),
    noResults: defineMessage({
        id: 'panneau.lists.noResults',
        defaultMessage: 'No items match the search or the filters.',
    }),
    resultsCount: defineMessage<{ count: number }>({
        id: 'panneau.lists.resultsCount',
        defaultMessage: '{count, plural, =0 {No items} one {# item} other {# items}}',
    }),
    resultsOnPage: defineMessage<{ count: number }>({
        id: 'panneau.lists.resultsOnPage',
        defaultMessage: '{count, plural, one {# item on this page} other {# items on this page}}',
    }),
    loading: defineMessage({
        id: 'panneau.lists.loading',
        defaultMessage: 'Loading the items…',
    }),
    loadingItem: defineMessage({
        id: 'panneau.lists.loadingItem',
        defaultMessage: 'Loading the item…',
    }),
    loadFailed: defineMessage({
        id: 'panneau.lists.loadFailed',
        defaultMessage: 'The items could not be loaded.',
    }),
    retry: defineMessage({ id: 'panneau.lists.retry', defaultMessage: 'Try again' }),
    pagination: defineMessage({ id: 'panneau.lists.pagination', defaultMessage: 'Pagination' }),
    range: defineMessage<{ start: number; end: number; total: number }>({
        id: 'panneau.lists.range',
        defaultMessage: '{start, number}–{end, number} of {total, number}',
    }),
    pageOf: defineMessage<{ page: number; lastPage: number }>({
        id: 'panneau.lists.pageOf',
        defaultMessage: 'Page {page, number} of {lastPage, number}',
    }),
    previousPage: defineMessage({
        id: 'panneau.lists.previousPage',
        defaultMessage: 'Previous page',
    }),
    nextPage: defineMessage({ id: 'panneau.lists.nextPage', defaultMessage: 'Next page' }),
    firstPage: defineMessage({ id: 'panneau.lists.firstPage', defaultMessage: 'First page' }),
    lastPage: defineMessage({ id: 'panneau.lists.lastPage', defaultMessage: 'Last page' }),
    goToPage: defineMessage({ id: 'panneau.lists.goToPage', defaultMessage: 'Go to page' }),
    ofLastPage: defineMessage<{ lastPage: number }>({
        id: 'panneau.lists.ofLastPage',
        defaultMessage: 'of {lastPage, number}',
    }),
    perPage: defineMessage({ id: 'panneau.lists.perPage', defaultMessage: 'Per page' }),
    editValue: defineMessage<{ field: string; item: string }>({
        id: 'panneau.lists.editValue',
        defaultMessage: 'Edit {field} of {item}',
    }),
    savingValue: defineMessage({ id: 'panneau.lists.savingValue', defaultMessage: 'Saving…' }),
    saveValueFailed: defineMessage({
        id: 'panneau.lists.saveValueFailed',
        defaultMessage: 'The change couldn’t be saved.',
    }),
    valueConflict: defineMessage({
        id: 'panneau.lists.valueConflict',
        defaultMessage: 'Someone else changed it to:',
    }),
    keepTheirs: defineMessage({ id: 'panneau.lists.keepTheirs', defaultMessage: 'Keep theirs' }),
    saveMine: defineMessage({ id: 'panneau.lists.saveMine', defaultMessage: 'Save mine' }),
    phoneExtension: defineMessage<{ number: string; extension: string }>({
        id: 'panneau.lists.phoneExtension',
        defaultMessage: '{number}, ext. {extension}',
    }),
    /** The group of the shortcuts of lists, in the help of shortcuts (decision 0112). */
    shortcutsGroup: defineMessage({ id: 'panneau.lists.shortcutsGroup', defaultMessage: 'Lists' }),
    nextItem: defineMessage({ id: 'panneau.lists.nextItem', defaultMessage: 'Next item' }),
    previousItem: defineMessage({
        id: 'panneau.lists.previousItem',
        defaultMessage: 'Previous item',
    }),
    selectNext: defineMessage({
        id: 'panneau.lists.selectNext',
        defaultMessage: 'Extend the selection down',
    }),
    selectPrevious: defineMessage({
        id: 'panneau.lists.selectPrevious',
        defaultMessage: 'Extend the selection up',
    }),
    openItem: defineMessage({ id: 'panneau.lists.openItem', defaultMessage: 'Open the item' }),
    toggleItem: defineMessage({
        id: 'panneau.lists.toggleItem',
        defaultMessage: 'Select or deselect the item',
    }),
    leaveItem: defineMessage({
        id: 'panneau.lists.leaveItem',
        defaultMessage: 'Clear the selection, or leave the item',
    }),
    focusSearch: defineMessage({
        id: 'panneau.lists.focusSearch',
        defaultMessage: 'Search the list',
    }),
};
