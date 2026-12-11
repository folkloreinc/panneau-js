import { defineMessage } from '../message';

/**
 * The messages of `@panneau/fields`, with their English text, which is also the default one. French
 * is in `../fr/fields.ts`.
 */
export const fieldsMessages = {
    add: defineMessage({ id: 'panneau.fields.add', defaultMessage: 'Add' }),
    showSecret: defineMessage({ id: 'panneau.fields.showSecret', defaultMessage: 'Show' }),
    hideSecret: defineMessage({ id: 'panneau.fields.hideSecret', defaultMessage: 'Hide' }),
    addType: defineMessage<{ type: string }>({
        id: 'panneau.fields.addType',
        defaultMessage: 'Add: {type}',
    }),
    remove: defineMessage({ id: 'panneau.fields.remove', defaultMessage: 'Remove' }),
    removeItem: defineMessage<{ index: number }>({
        id: 'panneau.fields.removeItem',
        defaultMessage: 'Remove item {index}',
    }),
    /** The toast after an item, a relation or a media is removed, with "Undo" (decision 0063). */
    removed: defineMessage<{ name: string }>({
        id: 'panneau.fields.removed',
        defaultMessage: '“{name}” removed',
    }),
    /** The toast that replaces it once the removal is undone. */
    restored: defineMessage<{ name: string }>({
        id: 'panneau.fields.restored',
        defaultMessage: '“{name}” put back',
    }),
    moveUp: defineMessage<{ index: number }>({
        id: 'panneau.fields.moveUp',
        defaultMessage: 'Move item {index} up',
    }),
    moveDown: defineMessage<{ index: number }>({
        id: 'panneau.fields.moveDown',
        defaultMessage: 'Move item {index} down',
    }),
    duplicateItem: defineMessage<{ index: number }>({
        id: 'panneau.fields.duplicateItem',
        defaultMessage: 'Duplicate item {index}',
    }),
    /** The menu of the tools of an item of a narrow repeater: move, duplicate, remove. */
    itemActions: defineMessage<{ index: number }>({
        id: 'panneau.fields.itemActions',
        defaultMessage: 'Actions for item {index}',
    }),
    /** The control between two items of a repeater that adds one there. */
    insertItem: defineMessage<{ before: number; after: number }>({
        id: 'panneau.fields.insertItem',
        defaultMessage: 'Add an item between items {before} and {after}',
    }),
    item: defineMessage<{ index: number }>({
        id: 'panneau.fields.item',
        defaultMessage: 'Item {index}',
    }),
    /**
     * An item of a repeater with a title of its own, where its number tells it apart: in the
     * labels of its handle and of the places it can go (decision 0111).
     */
    namedItem: defineMessage<{ name: string; index: number }>({
        id: 'panneau.fields.namedItem',
        defaultMessage: '{name} (item {index})',
    }),
    noItems: defineMessage({ id: 'panneau.fields.noItems', defaultMessage: 'No items yet.' }),
    collapseAll: defineMessage({
        id: 'panneau.fields.collapseAll',
        defaultMessage: 'Collapse all',
    }),
    expandAll: defineMessage({ id: 'panneau.fields.expandAll', defaultMessage: 'Expand all' }),
    itemHasErrors: defineMessage({
        id: 'panneau.fields.itemHasErrors',
        defaultMessage: 'Has errors',
    }),
    characterCount: defineMessage<{ count: number; max: number }>({
        id: 'panneau.fields.characterCount',
        defaultMessage: '{count, number} / {max, number} characters',
    }),
    openLink: defineMessage({ id: 'panneau.fields.openLink', defaultMessage: 'Open the link' }),
    pickColor: defineMessage({ id: 'panneau.fields.pickColor', defaultMessage: 'Pick a color' }),
    days: defineMessage({ id: 'panneau.fields.days', defaultMessage: 'Days' }),
    hours: defineMessage({ id: 'panneau.fields.hours', defaultMessage: 'Hours' }),
    minutes: defineMessage({ id: 'panneau.fields.minutes', defaultMessage: 'Minutes' }),
    seconds: defineMessage({ id: 'panneau.fields.seconds', defaultMessage: 'Seconds' }),
    daysUnit: defineMessage({ id: 'panneau.fields.daysUnit', defaultMessage: 'd' }),
    hoursUnit: defineMessage({ id: 'panneau.fields.hoursUnit', defaultMessage: 'h' }),
    minutesUnit: defineMessage({ id: 'panneau.fields.minutesUnit', defaultMessage: 'min' }),
    secondsUnit: defineMessage({ id: 'panneau.fields.secondsUnit', defaultMessage: 's' }),
    searchAddress: defineMessage({
        id: 'panneau.fields.searchAddress',
        defaultMessage: 'Search an address',
    }),
    noPlaces: defineMessage({ id: 'panneau.fields.noPlaces', defaultMessage: 'No places found' }),
    searchAddressHint: defineMessage<{ count: number }>({
        id: 'panneau.fields.searchAddressHint',
        defaultMessage: 'Type at least {count, plural, one {# character} other {# characters}}.',
    }),
    latitude: defineMessage({ id: 'panneau.fields.latitude', defaultMessage: 'Latitude' }),
    longitude: defineMessage({ id: 'panneau.fields.longitude', defaultMessage: 'Longitude' }),
    address: defineMessage({ id: 'panneau.fields.address', defaultMessage: 'Address' }),
    removePoint: defineMessage({
        id: 'panneau.fields.removePoint',
        defaultMessage: 'Remove the point',
    }),
    map: defineMessage<{ label: string }>({
        id: 'panneau.fields.map',
        defaultMessage: 'Map: {label}. Click to place the point, or drag the marker.',
    }),
    mapZoomHint: defineMessage<{ key: string }>({
        id: 'panneau.fields.mapZoomHint',
        defaultMessage: 'To zoom, scroll while holding {key}, or click the map first.',
    }),
    embedUrl: defineMessage({ id: 'panneau.fields.embedUrl', defaultMessage: 'URL' }),
    embedLoading: defineMessage({
        id: 'panneau.fields.embedLoading',
        defaultMessage: 'Getting the preview…',
    }),
    embedProviders: defineMessage<{ providers: string }>({
        id: 'panneau.fields.embedProviders',
        defaultMessage: 'Accepted providers: {providers}.',
    }),
    embedFailed: defineMessage({
        id: 'panneau.fields.embedFailed',
        defaultMessage: 'This URL can’t be embedded.',
    }),
    openEmbed: defineMessage({
        id: 'panneau.fields.openEmbed',
        defaultMessage: 'Open in a new window',
    }),
    jsonInvalid: defineMessage<{ error: string }>({
        id: 'panneau.fields.jsonInvalid',
        defaultMessage: 'This JSON doesn’t parse: {error}',
    }),
    generateSlug: defineMessage<{ field: string }>({
        id: 'panneau.fields.generateSlug',
        defaultMessage: 'Generate from {field}',
    }),
    slugTaken: defineMessage({
        id: 'panneau.fields.slugTaken',
        defaultMessage: 'This slug is already used.',
    }),
    openPage: defineMessage({
        id: 'panneau.fields.openPage',
        defaultMessage: 'Open the page in a new window',
    }),
    slugLocked: defineMessage({
        id: 'panneau.fields.slugLocked',
        defaultMessage: 'This address can’t be changed.',
    }),
    useSuggestion: defineMessage<{ suggestion: string }>({
        id: 'panneau.fields.useSuggestion',
        defaultMessage: 'Use {suggestion}',
    }),
    search: defineMessage({ id: 'panneau.fields.search', defaultMessage: 'Search…' }),
    noRelation: defineMessage({ id: 'panneau.fields.noRelation', defaultMessage: 'None' }),
    noResults: defineMessage({ id: 'panneau.fields.noResults', defaultMessage: 'No results' }),
    /** An item already chosen, among the results of a one-line relation picker: a press removes it. */
    relationSelected: defineMessage({
        id: 'panneau.fields.relationSelected',
        defaultMessage: 'Selected',
    }),
    relationResults: defineMessage<{ count: number }>({
        id: 'panneau.fields.relationResults',
        defaultMessage: '{count, plural, one {# result} other {# results}}',
    }),
    relationResultsShown: defineMessage<{ shown: number; count: number }>({
        id: 'panneau.fields.relationResultsShown',
        defaultMessage: '{shown} of {count, plural, one {# result} other {# results}}',
    }),
    createRelation: defineMessage<{ text: string }>({
        id: 'panneau.fields.createRelation',
        defaultMessage: 'Create “{text}”',
    }),
    createRelationFailed: defineMessage<{ text: string }>({
        id: 'panneau.fields.createRelationFailed',
        defaultMessage: '“{text}” couldn’t be created.',
    }),
    change: defineMessage({ id: 'panneau.fields.change', defaultMessage: 'Change' }),
    changeRelation: defineMessage<{ item: string }>({
        id: 'panneau.fields.changeRelation',
        defaultMessage: 'Change {item}',
    }),
    edit: defineMessage({ id: 'panneau.fields.edit', defaultMessage: 'Edit' }),
    editRelation: defineMessage<{ item: string }>({
        id: 'panneau.fields.editRelation',
        defaultMessage: 'Edit {item}',
    }),
    /** The menu of the actions of a chosen item, in a narrow field: change, edit, move, remove. */
    relationActions: defineMessage<{ item: string }>({
        id: 'panneau.fields.relationActions',
        defaultMessage: 'Actions for {item}',
    }),
    editRelationFailed: defineMessage<{ item: string }>({
        id: 'panneau.fields.editRelationFailed',
        defaultMessage: '“{item}” couldn’t be edited.',
    }),
    cancelChange: defineMessage({
        id: 'panneau.fields.cancelChange',
        defaultMessage: 'Cancel',
    }),
    relationUnavailable: defineMessage({
        id: 'panneau.fields.relationUnavailable',
        defaultMessage: 'Items can’t be searched here.',
    }),
    chooseFile: defineMessage({ id: 'panneau.fields.chooseFile', defaultMessage: 'Choose a file' }),
    chooseFiles: defineMessage({
        id: 'panneau.fields.chooseFiles',
        defaultMessage: 'Choose files',
    }),
    replaceFile: defineMessage({
        id: 'panneau.fields.replaceFile',
        defaultMessage: 'Replace the file',
    }),
    dropHere: defineMessage({ id: 'panneau.fields.dropHere', defaultMessage: 'or drop them here' }),
    dropZone: defineMessage({ id: 'panneau.fields.dropZone', defaultMessage: 'Drop files here' }),
    dropToUpload: defineMessage({
        id: 'panneau.fields.dropToUpload',
        defaultMessage: 'Drop to upload',
    }),
    onlyOneFile: defineMessage<{ name: string }>({
        id: 'panneau.fields.onlyOneFile',
        defaultMessage: 'Only one file can be added here: {name} was kept.',
    }),
    noFile: defineMessage({ id: 'panneau.fields.noFile', defaultMessage: 'No file' }),
    removeFile: defineMessage<{ name: string }>({
        id: 'panneau.fields.removeFile',
        defaultMessage: 'Remove {name}',
    }),
    rejectedType: defineMessage<{ name: string }>({
        id: 'panneau.fields.rejectedType',
        defaultMessage: '{name}: this type of file is not accepted.',
    }),
    rejectedSize: defineMessage<{ name: string; size: string }>({
        id: 'panneau.fields.rejectedSize',
        defaultMessage: '{name}: files can’t be larger than {size}.',
    }),
    uploads: defineMessage({ id: 'panneau.fields.uploads', defaultMessage: 'Uploads' }),
    uploading: defineMessage({ id: 'panneau.fields.uploading', defaultMessage: 'Uploading' }),
    uploadCompleting: defineMessage({
        id: 'panneau.fields.uploadCompleting',
        defaultMessage: 'Finishing',
    }),
    uploadPaused: defineMessage({ id: 'panneau.fields.uploadPaused', defaultMessage: 'Paused' }),
    uploadFailed: defineMessage<{ error: string }>({
        id: 'panneau.fields.uploadFailed',
        defaultMessage: 'Failed: {error}',
    }),
    pauseUpload: defineMessage<{ name: string }>({
        id: 'panneau.fields.pauseUpload',
        defaultMessage: 'Pause {name}',
    }),
    resumeUpload: defineMessage<{ name: string }>({
        id: 'panneau.fields.resumeUpload',
        defaultMessage: 'Resume {name}',
    }),
    cancelUpload: defineMessage<{ name: string }>({
        id: 'panneau.fields.cancelUpload',
        defaultMessage: 'Cancel {name}',
    }),
    retryUpload: defineMessage<{ name: string }>({
        id: 'panneau.fields.retryUpload',
        defaultMessage: 'Retry {name}',
    }),
    locales: defineMessage({ id: 'panneau.fields.locales', defaultMessage: 'Languages' }),
    localeEmpty: defineMessage<{ locale: string }>({
        id: 'panneau.fields.localeEmpty',
        defaultMessage: '{locale}, empty',
    }),
    localeInvalid: defineMessage<{ locale: string }>({
        id: 'panneau.fields.localeInvalid',
        defaultMessage: '{locale}, has errors',
    }),
    addLocale: defineMessage<{ locale: string }>({
        id: 'panneau.fields.addLocale',
        defaultMessage: 'Add a translation: {locale}',
    }),
    copyFromLocale: defineMessage<{ locale: string }>({
        id: 'panneau.fields.copyFromLocale',
        defaultMessage: 'Copy from {locale}',
    }),
    copyFromLocales: defineMessage({
        id: 'panneau.fields.copyFromLocales',
        defaultMessage: 'Copy from…',
    }),
    countryPlaceholder: defineMessage({
        id: 'panneau.fields.countryPlaceholder',
        defaultMessage: 'Choose a country',
    }),
    addCountry: defineMessage({
        id: 'panneau.fields.addCountry',
        defaultMessage: 'Add a country',
    }),
    noCountries: defineMessage({
        id: 'panneau.fields.noCountries',
        defaultMessage: 'No countries match',
    }),
    regionPlaceholder: defineMessage({
        id: 'panneau.fields.regionPlaceholder',
        defaultMessage: 'Choose a region',
    }),
    noRegions: defineMessage({
        id: 'panneau.fields.noRegions',
        defaultMessage: 'No regions match',
    }),
    telCountry: defineMessage({
        id: 'panneau.fields.telCountry',
        defaultMessage: 'Country of the number',
    }),
    telExtension: defineMessage({
        id: 'panneau.fields.telExtension',
        defaultMessage: 'Extension',
    }),
    telExtensionShort: defineMessage({
        id: 'panneau.fields.telExtensionShort',
        defaultMessage: 'ext.',
    }),
    addressStreet: defineMessage({ id: 'panneau.fields.addressStreet', defaultMessage: 'Address' }),
    addressUnit: defineMessage({
        id: 'panneau.fields.addressUnit',
        defaultMessage: 'Apartment, suite',
    }),
    addressCity: defineMessage({ id: 'panneau.fields.addressCity', defaultMessage: 'City' }),
    addressRegion: defineMessage({ id: 'panneau.fields.addressRegion', defaultMessage: 'Region' }),
    addressProvince: defineMessage({
        id: 'panneau.fields.addressProvince',
        defaultMessage: 'Province',
    }),
    addressState: defineMessage({ id: 'panneau.fields.addressState', defaultMessage: 'State' }),
    addressPostalCode: defineMessage({
        id: 'panneau.fields.addressPostalCode',
        defaultMessage: 'Postal code',
    }),
    addressZipCode: defineMessage({
        id: 'panneau.fields.addressZipCode',
        defaultMessage: 'ZIP code',
    }),
    addressPostalCodeFormat: defineMessage<{ example: string }>({
        id: 'panneau.fields.addressPostalCodeFormat',
        defaultMessage: 'Enter a postal code like {example}.',
    }),
    addressZipCodeFormat: defineMessage<{ example: string }>({
        id: 'panneau.fields.addressZipCodeFormat',
        defaultMessage: 'Enter a ZIP code like {example}.',
    }),
    addressCountry: defineMessage({
        id: 'panneau.fields.addressCountry',
        defaultMessage: 'Country',
    }),
    linkType: defineMessage({ id: 'panneau.fields.linkType', defaultMessage: 'Type of link' }),
    linkTypeUrl: defineMessage({ id: 'panneau.fields.linkTypeUrl', defaultMessage: 'URL' }),
    linkTypePage: defineMessage({ id: 'panneau.fields.linkTypePage', defaultMessage: 'Page' }),
    linkTypeEmail: defineMessage({ id: 'panneau.fields.linkTypeEmail', defaultMessage: 'Email' }),
    linkTypeTel: defineMessage({ id: 'panneau.fields.linkTypeTel', defaultMessage: 'Phone' }),
    linkTypeFile: defineMessage({ id: 'panneau.fields.linkTypeFile', defaultMessage: 'File' }),
    linkUrl: defineMessage({ id: 'panneau.fields.linkUrl', defaultMessage: 'URL' }),
    linkPage: defineMessage({ id: 'panneau.fields.linkPage', defaultMessage: 'Page' }),
    linkEmail: defineMessage({ id: 'panneau.fields.linkEmail', defaultMessage: 'Email address' }),
    linkTel: defineMessage({ id: 'panneau.fields.linkTel', defaultMessage: 'Phone number' }),
    linkFile: defineMessage({ id: 'panneau.fields.linkFile', defaultMessage: 'File' }),
    linkLabel: defineMessage({ id: 'panneau.fields.linkLabel', defaultMessage: 'Label' }),
    linkNewTab: defineMessage({
        id: 'panneau.fields.linkNewTab',
        defaultMessage: 'Open in a new tab',
    }),
    allDay: defineMessage({ id: 'panneau.fields.allDay', defaultMessage: 'All day' }),
    dateToday: defineMessage({ id: 'panneau.fields.dateToday', defaultMessage: 'Today' }),
    dateYesterday: defineMessage({
        id: 'panneau.fields.dateYesterday',
        defaultMessage: 'Yesterday',
    }),
    dateTomorrow: defineMessage({ id: 'panneau.fields.dateTomorrow', defaultMessage: 'Tomorrow' }),
    timeZone: defineMessage({ id: 'panneau.fields.timeZone', defaultMessage: 'Time zone' }),
    noTimeZones: defineMessage({
        id: 'panneau.fields.noTimeZones',
        defaultMessage: 'No time zones match',
    }),
    moneyCurrency: defineMessage({
        id: 'panneau.fields.moneyCurrency',
        defaultMessage: 'Currency',
    }),
    missingPlugin: defineMessage<{ type: string }>({
        id: 'panneau.fields.missingPlugin',
        defaultMessage: 'This field needs a plugin for the “{type}” type.',
    }),
};
