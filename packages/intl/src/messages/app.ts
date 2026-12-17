import { defineMessage } from '../message';

/**
 * The messages of `@panneau/app`, with their English text, which is also the default one. French
 * is in `../fr/app.ts`.
 */
export const appMessages = {
    loading: defineMessage({ id: 'panneau.app.loading', defaultMessage: 'Loading…' }),
    loadError: defineMessage({
        id: 'panneau.app.loadError',
        defaultMessage: 'The admin panel could not be loaded.',
    }),
    retry: defineMessage({ id: 'panneau.app.retry', defaultMessage: 'Try again' }),
    sessionEnded: defineMessage({
        id: 'panneau.app.sessionEnded',
        defaultMessage: 'Your session has ended.',
    }),
    logIn: defineMessage({ id: 'panneau.app.logIn', defaultMessage: 'Log in' }),
    logInAgain: defineMessage({
        id: 'panneau.app.logInAgain',
        defaultMessage: 'Your session has ended. Log in again to continue.',
    }),
    logInError: defineMessage({
        id: 'panneau.app.logInError',
        defaultMessage: 'You could not be logged in. Try again.',
    }),
    email: defineMessage({ id: 'panneau.app.email', defaultMessage: 'Email' }),
    password: defineMessage({ id: 'panneau.app.password', defaultMessage: 'Password' }),
    token: defineMessage({ id: 'panneau.app.token', defaultMessage: 'Token' }),
    remember: defineMessage({ id: 'panneau.app.remember', defaultMessage: 'Remember me' }),
    logInWith: defineMessage<{ provider: string }>({
        id: 'panneau.app.logInWith',
        defaultMessage: 'Log in with {provider}',
    }),
    or: defineMessage({ id: 'panneau.app.or', defaultMessage: 'or' }),
    forgotPassword: defineMessage({
        id: 'panneau.app.forgotPassword',
        defaultMessage: 'Forgot your password?',
    }),
    forgotPasswordTitle: defineMessage({
        id: 'panneau.app.forgotPasswordTitle',
        defaultMessage: 'Reset your password',
    }),
    forgotPasswordHelp: defineMessage({
        id: 'panneau.app.forgotPasswordHelp',
        defaultMessage:
            'Enter the email address of your account, and we’ll send you a link to choose a new password.',
    }),
    sendResetLink: defineMessage({
        id: 'panneau.app.sendResetLink',
        defaultMessage: 'Send the link',
    }),
    resetLinkSent: defineMessage({
        id: 'panneau.app.resetLinkSent',
        defaultMessage:
            'If an account has this address, a link to choose a new password is on its way. It can take a few minutes.',
    }),
    sendError: defineMessage({
        id: 'panneau.app.sendError',
        defaultMessage: 'The link could not be sent. Try again.',
    }),
    backToLogIn: defineMessage({ id: 'panneau.app.backToLogIn', defaultMessage: 'Back to login' }),
    resetPasswordTitle: defineMessage({
        id: 'panneau.app.resetPasswordTitle',
        defaultMessage: 'Choose a new password',
    }),
    newPassword: defineMessage({ id: 'panneau.app.newPassword', defaultMessage: 'New password' }),
    confirmPassword: defineMessage({
        id: 'panneau.app.confirmPassword',
        defaultMessage: 'Confirm the new password',
    }),
    passwordsDiffer: defineMessage({
        id: 'panneau.app.passwordsDiffer',
        defaultMessage: 'The two passwords are different.',
    }),
    resetPassword: defineMessage({
        id: 'panneau.app.resetPassword',
        defaultMessage: 'Change the password',
    }),
    resetPasswordError: defineMessage({
        id: 'panneau.app.resetPasswordError',
        defaultMessage: 'The password could not be changed. Try again.',
    }),
    resetLinkIncomplete: defineMessage({
        id: 'panneau.app.resetLinkIncomplete',
        defaultMessage: 'This link is incomplete. Ask for a new one from the login page.',
    }),
    invitationTitle: defineMessage({
        id: 'panneau.app.invitationTitle',
        defaultMessage: 'Choose your password',
    }),
    invitationHelp: defineMessage({
        id: 'panneau.app.invitationHelp',
        defaultMessage: 'You were invited. Choose the password you will log in with.',
    }),
    confirmTheChosenPassword: defineMessage({
        id: 'panneau.app.confirmTheChosenPassword',
        defaultMessage: 'Confirm the password',
    }),
    acceptInvitation: defineMessage({
        id: 'panneau.app.acceptInvitation',
        defaultMessage: 'Set the password and continue',
    }),
    acceptInvitationError: defineMessage({
        id: 'panneau.app.acceptInvitationError',
        defaultMessage: 'The password could not be set. Try again.',
    }),
    invitationExpired: defineMessage({
        id: 'panneau.app.invitationExpired',
        defaultMessage:
            'This invitation link has expired or was already used. If you already chose your password, log in. Otherwise, ask the person who invited you for a new invitation.',
    }),
    invitationIncomplete: defineMessage({
        id: 'panneau.app.invitationIncomplete',
        defaultMessage:
            'This link is incomplete. Open the link of the invitation email again, or ask the person who invited you for a new invitation.',
    }),
    goToLogIn: defineMessage({ id: 'panneau.app.goToLogIn', defaultMessage: 'Go to login' }),
    passwordWasReset: defineMessage({
        id: 'panneau.app.passwordWasReset',
        defaultMessage: 'Your password was changed. Log in with your new password.',
    }),
    verifyEmailTitle: defineMessage({
        id: 'panneau.app.verifyEmailTitle',
        defaultMessage: 'Verify your email address',
    }),
    verifyEmailHelp: defineMessage({
        id: 'panneau.app.verifyEmailHelp',
        defaultMessage:
            'Open the link we sent to your email address to verify it, then continue. If you can’t find it, we can send a new one.',
    }),
    sendVerificationLink: defineMessage({
        id: 'panneau.app.sendVerificationLink',
        defaultMessage: 'Send a new link',
    }),
    verificationLinkSent: defineMessage({
        id: 'panneau.app.verificationLinkSent',
        defaultMessage: 'A new link is on its way. It can take a few minutes.',
    }),
    verifyingEmail: defineMessage({
        id: 'panneau.app.verifyingEmail',
        defaultMessage: 'Verifying your email address…',
    }),
    emailWasVerified: defineMessage({
        id: 'panneau.app.emailWasVerified',
        defaultMessage: 'Your email address is verified.',
    }),
    verifyEmailError: defineMessage({
        id: 'panneau.app.verifyEmailError',
        defaultMessage: 'Your email address could not be verified. Try again.',
    }),
    verifyLinkIncomplete: defineMessage({
        id: 'panneau.app.verifyLinkIncomplete',
        defaultMessage: 'This link is incomplete. Open the link of the email again.',
    }),
    continue: defineMessage({ id: 'panneau.app.continue', defaultMessage: 'Continue' }),
    providerFailed: defineMessage({
        id: 'panneau.app.providerFailed',
        defaultMessage: 'The login with your account didn’t work. Try again.',
    }),
    providerNoEmail: defineMessage({
        id: 'panneau.app.providerNoEmail',
        defaultMessage: 'Your account has no verified email address.',
    }),
    providerDomain: defineMessage({
        id: 'panneau.app.providerDomain',
        defaultMessage: 'Your email address isn’t allowed here.',
    }),
    providerAccess: defineMessage({
        id: 'panneau.app.providerAccess',
        defaultMessage: 'No account of this admin panel has your email address.',
    }),
    logInWithPasskey: defineMessage({
        id: 'panneau.app.logInWithPasskey',
        defaultMessage: 'Log in with a passkey',
    }),
    passkeyLogInError: defineMessage({
        id: 'panneau.app.passkeyLogInError',
        defaultMessage: 'You could not be logged in with this passkey. Try again.',
    }),
    passkeys: defineMessage({ id: 'panneau.app.passkeys', defaultMessage: 'Passkeys' }),
    passkeysHelp: defineMessage({
        id: 'panneau.app.passkeysHelp',
        defaultMessage:
            'A passkey logs you in with the lock of your device (a fingerprint, your face, a PIN), without a password.',
    }),
    noPasskeys: defineMessage({
        id: 'panneau.app.noPasskeys',
        defaultMessage: 'You have no passkeys yet.',
    }),
    passkeyNeverUsed: defineMessage({
        id: 'panneau.app.passkeyNeverUsed',
        defaultMessage: 'never used',
    }),
    removePasskey: defineMessage({ id: 'panneau.app.removePasskey', defaultMessage: 'Remove' }),
    addPasskey: defineMessage({ id: 'panneau.app.addPasskey', defaultMessage: 'Add a passkey' }),
    passkeyName: defineMessage({
        id: 'panneau.app.passkeyName',
        defaultMessage: 'Name of the passkey',
    }),
    passkeyError: defineMessage({
        id: 'panneau.app.passkeyError',
        defaultMessage: 'The passkey could not be saved. Try again.',
    }),
    passkeyAdded: defineMessage<{ date: string }>({
        id: 'panneau.app.passkeyAdded',
        defaultMessage: 'added on {date}',
    }),
    passkeyUsed: defineMessage<{ date: string }>({
        id: 'panneau.app.passkeyUsed',
        defaultMessage: 'last used on {date}',
    }),
    removePasskeyNamed: defineMessage<{ name: string }>({
        id: 'panneau.app.removePasskeyNamed',
        defaultMessage: 'Remove the passkey {name}',
    }),
    passkeySuggestionTitle: defineMessage({
        id: 'panneau.app.passkeySuggestionTitle',
        defaultMessage: 'Log in faster with a passkey',
    }),
    passkeySuggestionLater: defineMessage({
        id: 'panneau.app.passkeySuggestionLater',
        defaultMessage: 'You can also add one later, on your account page.',
    }),
    passkeySuggestionAdded: defineMessage({
        id: 'panneau.app.passkeySuggestionAdded',
        defaultMessage: 'Passkey added. Next time, log in with it.',
    }),
    notNow: defineMessage({ id: 'panneau.app.notNow', defaultMessage: 'Not now' }),
    connections: defineMessage({
        id: 'panneau.app.connections',
        defaultMessage: 'Connections',
    }),
    connectionsHelp: defineMessage({
        id: 'panneau.app.connectionsHelp',
        defaultMessage:
            'AI agents connect to this admin through its MCP server, and work in it as you, with your permissions. Each connection below lets one in.',
    }),
    mcpServerUrl: defineMessage({
        id: 'panneau.app.mcpServerUrl',
        defaultMessage: 'Address of the MCP server',
    }),
    copy: defineMessage({
        id: 'panneau.app.copy',
        defaultMessage: 'Copy',
    }),
    copied: defineMessage({
        id: 'panneau.app.copied',
        defaultMessage: 'Copied',
    }),
    copyMcpServerUrl: defineMessage({
        id: 'panneau.app.copyMcpServerUrl',
        defaultMessage: 'Copy the address of the MCP server',
    }),
    noConnections: defineMessage({
        id: 'panneau.app.noConnections',
        defaultMessage: 'You have no connections yet.',
    }),
    connectionToken: defineMessage({
        id: 'panneau.app.connectionToken',
        defaultMessage: 'personal token',
    }),
    connectionClient: defineMessage({
        id: 'panneau.app.connectionClient',
        defaultMessage: 'app',
    }),
    connectionRead: defineMessage({
        id: 'panneau.app.connectionRead',
        defaultMessage: 'read',
    }),
    connectionWrite: defineMessage({
        id: 'panneau.app.connectionWrite',
        defaultMessage: 'read and change',
    }),
    connectionCreated: defineMessage<{ date: string }>({
        id: 'panneau.app.connectionCreated',
        defaultMessage: 'made on {date}',
    }),
    connectionUsed: defineMessage<{ date: string }>({
        id: 'panneau.app.connectionUsed',
        defaultMessage: 'last used on {date}',
    }),
    connectionExpires: defineMessage<{ date: string }>({
        id: 'panneau.app.connectionExpires',
        defaultMessage: 'expires on {date}',
    }),
    connectionNeverExpires: defineMessage({
        id: 'panneau.app.connectionNeverExpires',
        defaultMessage: 'never expires',
    }),
    revokeConnection: defineMessage({
        id: 'panneau.app.revokeConnection',
        defaultMessage: 'Revoke',
    }),
    revokeConnectionNamed: defineMessage<{ name: string }>({
        id: 'panneau.app.revokeConnectionNamed',
        defaultMessage: 'Revoke the connection {name}',
    }),
    revokeConnectionTitle: defineMessage<{ name: string }>({
        id: 'panneau.app.revokeConnectionTitle',
        defaultMessage: 'Revoke {name}?',
    }),
    revokeTokenMessage: defineMessage({
        id: 'panneau.app.revokeTokenMessage',
        defaultMessage: 'The agents that use this token will no longer get in.',
    }),
    revokeClientMessage: defineMessage({
        id: 'panneau.app.revokeClientMessage',
        defaultMessage:
            'This app will no longer get in. To use it again, you will have to authorize it again.',
    }),
    revokeConnectionError: defineMessage({
        id: 'panneau.app.revokeConnectionError',
        defaultMessage: 'The connection could not be revoked. Try again.',
    }),
    newToken: defineMessage({
        id: 'panneau.app.newToken',
        defaultMessage: 'New personal token',
    }),
    tokenName: defineMessage({
        id: 'panneau.app.tokenName',
        defaultMessage: 'Name of the token',
    }),
    tokenWrite: defineMessage({
        id: 'panneau.app.tokenWrite',
        defaultMessage: 'Can change content',
    }),
    tokenWriteHelp: defineMessage({
        id: 'panneau.app.tokenWriteHelp',
        defaultMessage: 'Without it, the agents that use the token can only read.',
    }),
    makeToken: defineMessage({
        id: 'panneau.app.makeToken',
        defaultMessage: 'Make the token',
    }),
    tokenError: defineMessage({
        id: 'panneau.app.tokenError',
        defaultMessage: 'The token could not be made. Try again.',
    }),
    tokensUnavailable: defineMessage({
        id: 'panneau.app.tokensUnavailable',
        defaultMessage: 'Your account can’t make personal tokens.',
    }),
    tokenMadeHelp: defineMessage({
        id: 'panneau.app.tokenMadeHelp',
        defaultMessage: 'Copy this token now and paste it in your agent: it won’t be shown again.',
    }),
    copyToken: defineMessage({
        id: 'panneau.app.copyToken',
        defaultMessage: 'Copy the token',
    }),
    connectHelp: defineMessage({
        id: 'panneau.app.connectHelp',
        defaultMessage: 'How to connect',
    }),
    connectClients: defineMessage({
        id: 'panneau.app.connectClients',
        defaultMessage: 'Clients',
    }),
    connectClaude: defineMessage({
        id: 'panneau.app.connectClaude',
        defaultMessage: 'Claude (desktop and claude.ai)',
    }),
    connectClaudeSettings: defineMessage({
        id: 'panneau.app.connectClaudeSettings',
        defaultMessage: 'In Claude, open Settings, then Connectors.',
    }),
    connectClaudeAdd: defineMessage({
        id: 'panneau.app.connectClaudeAdd',
        defaultMessage: 'Choose Add custom connector, and paste the address of the MCP server.',
    }),
    connectClaudeAuthorize: defineMessage({
        id: 'panneau.app.connectClaudeAuthorize',
        defaultMessage: 'Authorize Claude in the page that opens.',
    }),
    connectClaudeCode: defineMessage({
        id: 'panneau.app.connectClaudeCode',
        defaultMessage: 'Claude Code',
    }),
    connectClaudeCodeHelp: defineMessage({
        id: 'panneau.app.connectClaudeCodeHelp',
        defaultMessage: 'Run this command in a terminal.',
    }),
    connectClaudeCodeOAuthHelp: defineMessage({
        id: 'panneau.app.connectClaudeCodeOAuthHelp',
        defaultMessage:
            'Run this command in a terminal, then /mcp in Claude Code to authorize the connection.',
    }),
    connectOtherClients: defineMessage({
        id: 'panneau.app.connectOtherClients',
        defaultMessage: 'Other clients (Cursor, VS Code…)',
    }),
    connectOtherClientsHelp: defineMessage({
        id: 'panneau.app.connectOtherClientsHelp',
        defaultMessage:
            'Add this server to the MCP configuration of the client. VS Code names the list “servers” instead of “mcpServers”.',
    }),
    connectTokenPlaceholder: defineMessage({
        id: 'panneau.app.connectTokenPlaceholder',
        defaultMessage: 'YOUR_TOKEN',
    }),
    connectReplaceToken: defineMessage<{ placeholder: string }>({
        id: 'panneau.app.connectReplaceToken',
        defaultMessage: 'Replace {placeholder} with a personal token.',
    }),
    connectMakeToken: defineMessage<{ placeholder: string; button: string }>({
        id: 'panneau.app.connectMakeToken',
        defaultMessage:
            'Replace {placeholder} with a personal token: make one with “{button}”, below.',
    }),
    copyCommand: defineMessage({
        id: 'panneau.app.copyCommand',
        defaultMessage: 'Copy the command',
    }),
    copyConfiguration: defineMessage({
        id: 'panneau.app.copyConfiguration',
        defaultMessage: 'Copy the configuration',
    }),
    account: defineMessage({ id: 'panneau.app.account', defaultMessage: 'Your account' }),
    userMenu: defineMessage<{ name: string }>({
        id: 'panneau.app.userMenu',
        defaultMessage: 'Your account ({name})',
    }),
    accountProfile: defineMessage({ id: 'panneau.app.accountProfile', defaultMessage: 'Profile' }),
    name: defineMessage({ id: 'panneau.app.name', defaultMessage: 'Name' }),
    saveAccount: defineMessage({ id: 'panneau.app.saveAccount', defaultMessage: 'Save' }),
    accountSaved: defineMessage({
        id: 'panneau.app.accountSaved',
        defaultMessage: 'Your account was saved.',
    }),
    accountSaveError: defineMessage({
        id: 'panneau.app.accountSaveError',
        defaultMessage: 'Your account could not be saved. Try again.',
    }),
    accountLoadError: defineMessage({
        id: 'panneau.app.accountLoadError',
        defaultMessage: 'Your account could not be loaded.',
    }),
    currentPassword: defineMessage({
        id: 'panneau.app.currentPassword',
        defaultMessage: 'Current password',
    }),
    changePassword: defineMessage({
        id: 'panneau.app.changePassword',
        defaultMessage: 'Change the password',
    }),
    passwordChanged: defineMessage({
        id: 'panneau.app.passwordChanged',
        defaultMessage: 'Your password was changed.',
    }),
    twoFactorOn: defineMessage({
        id: 'panneau.app.twoFactorOn',
        defaultMessage: 'Two-factor authentication is on.',
    }),
    twoFactorOffHelp: defineMessage({
        id: 'panneau.app.twoFactorOffHelp',
        defaultMessage:
            'Add a second step to your login: a code of an authenticator app on your phone.',
    }),
    newRecoveryCodes: defineMessage({
        id: 'panneau.app.newRecoveryCodes',
        defaultMessage: 'New recovery codes',
    }),
    turnOffTwoFactor: defineMessage({
        id: 'panneau.app.turnOffTwoFactor',
        defaultMessage: 'Turn it off',
    }),
    twoFactorRequired: defineMessage({
        id: 'panneau.app.twoFactorRequired',
        defaultMessage: 'Your account requires it: it can’t be turned off.',
    }),
    twoFactorTitle: defineMessage({
        id: 'panneau.app.twoFactorTitle',
        defaultMessage: 'Two-factor authentication',
    }),
    twoFactorCodeHelp: defineMessage({
        id: 'panneau.app.twoFactorCodeHelp',
        defaultMessage: 'Enter the code that your authenticator app shows.',
    }),
    twoFactorRecoveryHelp: defineMessage({
        id: 'panneau.app.twoFactorRecoveryHelp',
        defaultMessage: 'Enter one of your recovery codes. Each one works once.',
    }),
    authenticationCode: defineMessage({
        id: 'panneau.app.authenticationCode',
        defaultMessage: 'Code',
    }),
    recoveryCode: defineMessage({
        id: 'panneau.app.recoveryCode',
        defaultMessage: 'Recovery code',
    }),
    withRecoveryCode: defineMessage({
        id: 'panneau.app.withRecoveryCode',
        defaultMessage: 'Use a recovery code',
    }),
    withAuthenticationCode: defineMessage({
        id: 'panneau.app.withAuthenticationCode',
        defaultMessage: 'Use a code of the app',
    }),
    verify: defineMessage({
        id: 'panneau.app.verify',
        defaultMessage: 'Verify',
    }),
    twoFactorError: defineMessage({
        id: 'panneau.app.twoFactorError',
        defaultMessage: 'The code could not be checked. Try again.',
    }),
    setUpTwoFactor: defineMessage({
        id: 'panneau.app.setUpTwoFactor',
        defaultMessage: 'Set up two-factor authentication',
    }),
    twoFactorRequiredHelp: defineMessage({
        id: 'panneau.app.twoFactorRequiredHelp',
        defaultMessage:
            'Your account needs two-factor authentication. Set it up with an authenticator app to continue.',
    }),
    twoFactorScan: defineMessage({
        id: 'panneau.app.twoFactorScan',
        defaultMessage:
            'Scan the QR code with your authenticator app, or type the key, then enter the code it shows.',
    }),
    twoFactorQrCode: defineMessage({
        id: 'panneau.app.twoFactorQrCode',
        defaultMessage: 'QR code of the key',
    }),
    twoFactorKey: defineMessage({
        id: 'panneau.app.twoFactorKey',
        defaultMessage: 'Key',
    }),
    openInApp: defineMessage({
        id: 'panneau.app.openInApp',
        defaultMessage: 'Open in an authenticator app',
    }),
    confirm: defineMessage({
        id: 'panneau.app.confirm',
        defaultMessage: 'Confirm',
    }),
    cancel: defineMessage({
        id: 'panneau.app.cancel',
        defaultMessage: 'Cancel',
    }),
    done: defineMessage({
        id: 'panneau.app.done',
        defaultMessage: 'Done',
    }),
    recoveryCodes: defineMessage({
        id: 'panneau.app.recoveryCodes',
        defaultMessage: 'Recovery codes',
    }),
    recoveryCodesHelp: defineMessage({
        id: 'panneau.app.recoveryCodesHelp',
        defaultMessage:
            'Keep these recovery codes somewhere safe: each one logs you in once if you lose your authenticator app. They won’t be shown again.',
    }),
    copyCodes: defineMessage({
        id: 'panneau.app.copyCodes',
        defaultMessage: 'Copy the codes',
    }),
    codesCopied: defineMessage({
        id: 'panneau.app.codesCopied',
        defaultMessage: 'Codes copied',
    }),
    twoFactorSetupError: defineMessage({
        id: 'panneau.app.twoFactorSetupError',
        defaultMessage: 'Two-factor authentication could not be set up. Try again.',
    }),
    passwordConfirmationTitle: defineMessage({
        id: 'panneau.app.passwordConfirmationTitle',
        defaultMessage: 'Confirm your password',
    }),
    passwordConfirmationHelp: defineMessage({
        id: 'panneau.app.passwordConfirmationHelp',
        defaultMessage: 'For your security, enter your password to continue.',
    }),
    passwordConfirmationError: defineMessage({
        id: 'panneau.app.passwordConfirmationError',
        defaultMessage: 'The password could not be confirmed. Try again.',
    }),
    logOut: defineMessage({ id: 'panneau.app.logOut', defaultMessage: 'Log out' }),
    logOutError: defineMessage({
        id: 'panneau.app.logOutError',
        defaultMessage: 'You could not be logged out. Try again.',
    }),
    skipToContent: defineMessage({
        id: 'panneau.app.skipToContent',
        defaultMessage: 'Skip to content',
    }),
    navigation: defineMessage({ id: 'panneau.app.navigation', defaultMessage: 'Main navigation' }),
    collapseSidebar: defineMessage({
        id: 'panneau.app.collapseSidebar',
        defaultMessage: 'Collapse the sidebar',
    }),
    /** The shortcut that collapses or expands the sidebar, in the help of shortcuts. */
    toggleSidebar: defineMessage({
        id: 'panneau.app.toggleSidebar',
        defaultMessage: 'Collapse or expand the sidebar',
    }),
    expandSidebar: defineMessage({
        id: 'panneau.app.expandSidebar',
        defaultMessage: 'Expand the sidebar',
    }),
    openMenu: defineMessage({ id: 'panneau.app.openMenu', defaultMessage: 'Open the menu' }),
    closeMenu: defineMessage({ id: 'panneau.app.closeMenu', defaultMessage: 'Close the menu' }),
    more: defineMessage({ id: 'panneau.app.more', defaultMessage: 'More' }),
    preferences: defineMessage({ id: 'panneau.app.preferences', defaultMessage: 'Preferences' }),
    appearance: defineMessage({ id: 'panneau.app.appearance', defaultMessage: 'Appearance' }),
    colorSchemeOption: defineMessage<{ scheme: string }>({
        id: 'panneau.app.colorSchemeOption',
        defaultMessage: '{scheme, select, light {Light} dark {Dark} other {Same as the system}}',
    }),
    colorScheme: defineMessage<{ scheme: string }>({
        id: 'panneau.app.colorScheme',
        defaultMessage:
            'Appearance: {scheme, select, light {light} dark {dark} other {same as the system}}',
    }),
    densityTitle: defineMessage({ id: 'panneau.app.densityTitle', defaultMessage: 'Density' }),
    densityOption: defineMessage<{ density: string }>({
        id: 'panneau.app.densityOption',
        defaultMessage:
            '{density, select, compact {Compact} comfortable {Comfortable} other {Large}}',
    }),
    density: defineMessage<{ density: string }>({
        id: 'panneau.app.density',
        defaultMessage:
            'Density: {density, select, compact {compact} comfortable {comfortable} other {large}}',
    }),
    language: defineMessage({ id: 'panneau.app.language', defaultMessage: 'Language' }),
    languageButton: defineMessage<{ language: string }>({
        id: 'panneau.app.languageButton',
        defaultMessage: 'Language: {language}',
    }),
    home: defineMessage({ id: 'panneau.app.home', defaultMessage: 'Home' }),
    /** The welcome of the home page, by the time of day: `morning`, `afternoon`, `evening` or `night`. */
    welcome: defineMessage<{ name: string; time: string }>({
        id: 'panneau.app.welcome',
        defaultMessage:
            '{time, select, morning {Good morning, {name}.} afternoon {Good afternoon, {name}.} evening {Good evening, {name}.} other {Hello, {name}.}}',
    }),
    create: defineMessage<{ resource: string }>({
        id: 'panneau.app.create',
        defaultMessage: 'New {resource}',
    }),
    /** The choice of the type of a new item (decision 0077): its page and its menu. */
    chooseType: defineMessage<{ resource: string }>({
        id: 'panneau.app.chooseType',
        defaultMessage: 'Which type of {resource}?',
    }),
    /** The title of a page whose form has unsaved changes, in the browser's tab. */
    unsavedTitle: defineMessage<{ title: string }>({
        id: 'panneau.app.unsavedTitle',
        defaultMessage: '• {title}',
    }),
    edit: defineMessage<{ resource: string }>({
        id: 'panneau.app.edit',
        defaultMessage: 'Edit the {resource}',
    }),
    created: defineMessage<{ resource: string }>({
        id: 'panneau.app.created',
        defaultMessage: 'The {resource} was created.',
    }),
    itemCreated: defineMessage<{ title: string }>({
        id: 'panneau.app.itemCreated',
        defaultMessage: '“{title}” created.',
    }),
    openCreated: defineMessage({
        id: 'panneau.app.openCreated',
        defaultMessage: 'Open',
    }),
    saved: defineMessage<{ resource: string }>({
        id: 'panneau.app.saved',
        defaultMessage: 'The {resource} was saved.',
    }),
    itemLoadError: defineMessage<{ resource: string }>({
        id: 'panneau.app.itemLoadError',
        defaultMessage: 'The {resource} could not be loaded.',
    }),
    itemPanel: defineMessage<{ resource: string }>({
        id: 'panneau.app.itemPanel',
        defaultMessage: 'Details of the {resource}',
    }),
    editItem: defineMessage({ id: 'panneau.app.editItem', defaultMessage: 'Edit' }),
    preview: defineMessage({ id: 'panneau.app.preview', defaultMessage: 'Preview' }),
    details: defineMessage({ id: 'panneau.app.details', defaultMessage: 'Details' }),
    previewOf: defineMessage<{ title: string }>({
        id: 'panneau.app.previewOf',
        defaultMessage: 'Preview of “{title}”',
    }),
    previewLoading: defineMessage({
        id: 'panneau.app.previewLoading',
        defaultMessage: 'Loading the preview…',
    }),
    previewError: defineMessage({
        id: 'panneau.app.previewError',
        defaultMessage: 'The preview could not be loaded.',
    }),
    previewMissing: defineMessage({
        id: 'panneau.app.previewMissing',
        defaultMessage: 'This preview can’t be shown.',
    }),
    openPreview: defineMessage({
        id: 'panneau.app.openPreview',
        defaultMessage: 'Open in a new tab',
    }),
    openOriginal: defineMessage({
        id: 'panneau.app.openOriginal',
        defaultMessage: 'Open the original file',
    }),
    goTo: defineMessage({ id: 'panneau.app.goTo', defaultMessage: 'Go to…' }),
    actionRuns: defineMessage({ id: 'panneau.app.actionRuns', defaultMessage: 'Actions' }),
    actionRunsLabel: defineMessage<{ count: number }>({
        id: 'panneau.app.actionRunsLabel',
        defaultMessage:
            '{count, plural, =0 {Actions} one {Actions, # in progress} other {Actions, # in progress}}',
    }),
    context: defineMessage({ id: 'panneau.app.context', defaultMessage: 'Context' }),
    contextNone: defineMessage({ id: 'panneau.app.contextNone', defaultMessage: 'All' }),
    contextChange: defineMessage<{ context: string }>({
        id: 'panneau.app.contextChange',
        defaultMessage: 'Change the context ({context})',
    }),
    contextRequired: defineMessage({
        id: 'panneau.app.contextRequired',
        defaultMessage: 'Choose where to work',
    }),
    contextRequiredText: defineMessage({
        id: 'panneau.app.contextRequiredText',
        defaultMessage: 'What the admin shows depends on it.',
    }),
    profile: defineMessage<{ name: string }>({
        id: 'panneau.app.profile',
        defaultMessage: 'Your profile ({name})',
    }),
    groupThisPage: defineMessage({
        id: 'panneau.app.groupThisPage',
        defaultMessage: 'On this page',
    }),
    groupRecent: defineMessage({ id: 'panneau.app.groupRecent', defaultMessage: 'Recent' }),
    groupNavigation: defineMessage({
        id: 'panneau.app.groupNavigation',
        defaultMessage: 'Navigation',
    }),
    groupCreate: defineMessage({ id: 'panneau.app.groupCreate', defaultMessage: 'Create' }),
    groupCommands: defineMessage({ id: 'panneau.app.groupCommands', defaultMessage: 'Commands' }),
    groupActions: defineMessage({ id: 'panneau.app.groupActions', defaultMessage: 'Actions' }),
    groupSearchIn: defineMessage({ id: 'panneau.app.groupSearchIn', defaultMessage: 'Search in' }),
    searchPlaceholder: defineMessage({
        id: 'panneau.app.searchPlaceholder',
        defaultMessage: 'Search…',
    }),
    searchMinLength: defineMessage<{ count: number }>({
        id: 'panneau.app.searchMinLength',
        defaultMessage: 'Type at least {count, plural, one {# character} other {# characters}}.',
    }),
    seeAllResults: defineMessage<{ count: number }>({
        id: 'panneau.app.seeAllResults',
        defaultMessage: 'See all {count, plural, one {# result} other {# results}}',
    }),
    searching: defineMessage({ id: 'panneau.app.searching', defaultMessage: 'Searching…' }),
    searchRateLimited: defineMessage({
        id: 'panneau.app.searchRateLimited',
        defaultMessage: 'Too many searches. Wait a moment before the next one.',
    }),
    searchError: defineMessage({
        id: 'panneau.app.searchError',
        defaultMessage: 'The search failed. The other results are still here.',
    }),
    notFound: defineMessage({ id: 'panneau.app.notFound', defaultMessage: 'Page not found' }),
    notFoundText: defineMessage({
        id: 'panneau.app.notFoundText',
        defaultMessage: 'This page doesn’t exist, or you can’t see it.',
    }),
    itemForbidden: defineMessage<{ resource: string }>({
        id: 'panneau.app.itemForbidden',
        defaultMessage: 'You can’t view this {resource}.',
    }),
    itemUpdateForbidden: defineMessage<{ resource: string }>({
        id: 'panneau.app.itemUpdateForbidden',
        defaultMessage: 'You can’t edit this {resource}.',
    }),
    itemGone: defineMessage<{ resource: string }>({
        id: 'panneau.app.itemGone',
        defaultMessage: 'This {resource} doesn’t exist anymore, or you can’t see it.',
    }),
    backHome: defineMessage({ id: 'panneau.app.backHome', defaultMessage: 'Back to home' }),
    forbidden: defineMessage({ id: 'panneau.app.forbidden', defaultMessage: 'Access denied' }),
    forbiddenText: defineMessage({
        id: 'panneau.app.forbiddenText',
        defaultMessage: 'You don’t have access to this page. Ask an administrator if you need it.',
    }),
    serverError: defineMessage({
        id: 'panneau.app.serverError',
        defaultMessage: 'Something went wrong',
    }),
    serverErrorText: defineMessage({
        id: 'panneau.app.serverErrorText',
        defaultMessage: 'The server ran into a problem. Try again in a moment.',
    }),
    pageError: defineMessage({
        id: 'panneau.app.pageError',
        defaultMessage: 'Something went wrong',
    }),
    pageErrorText: defineMessage({
        id: 'panneau.app.pageErrorText',
        defaultMessage: 'This page ran into a problem. Try again, or go back to the home page.',
    }),
    pageNotLoaded: defineMessage({
        id: 'panneau.app.pageNotLoaded',
        defaultMessage: 'This page couldn’t be loaded',
    }),
    pageNotLoadedText: defineMessage({
        id: 'panneau.app.pageNotLoadedText',
        defaultMessage:
            'Part of the app didn’t load: the connection failed, or the app was updated since this page was opened. Try again, or reload the page.',
    }),
    reloadPage: defineMessage({ id: 'panneau.app.reloadPage', defaultMessage: 'Reload the page' }),
    offline: defineMessage({ id: 'panneau.app.offline', defaultMessage: 'You’re offline' }),
    offlineText: defineMessage({
        id: 'panneau.app.offlineText',
        defaultMessage: 'Check your connection. The page loads again once you’re back online.',
    }),
    unreachable: defineMessage({
        id: 'panneau.app.unreachable',
        defaultMessage: 'The server can’t be reached',
    }),
    unreachableText: defineMessage({
        id: 'panneau.app.unreachableText',
        defaultMessage: 'It may be down or restarting. Try again in a moment.',
    }),
    missingPage: defineMessage({
        id: 'panneau.app.missingPage',
        defaultMessage: 'This page can’t be shown.',
    }),
    dashboardEmpty: defineMessage({
        id: 'panneau.app.dashboardEmpty',
        defaultMessage: 'This page has nothing to show yet.',
    }),
    missingWidget: defineMessage({
        id: 'panneau.app.missingWidget',
        defaultMessage: 'This part of the page can’t be shown.',
    }),
    widgetLoading: defineMessage<{ label: string }>({
        id: 'panneau.app.widgetLoading',
        defaultMessage: 'Loading {label}…',
    }),
    widgetError: defineMessage({
        id: 'panneau.app.widgetError',
        defaultMessage: 'This widget couldn’t load.',
    }),
    widgetsAllHidden: defineMessage({
        id: 'panneau.app.widgetsAllHidden',
        defaultMessage: 'There’s nothing to show here.',
    }),
    widgetsUnavailable: defineMessage({
        id: 'panneau.app.widgetsUnavailable',
        defaultMessage: 'The numbers are unavailable for now.',
    }),
    widgetEmpty: defineMessage({
        id: 'panneau.app.widgetEmpty',
        defaultMessage: 'Nothing here yet.',
    }),
    widgetSeeAll: defineMessage({ id: 'panneau.app.widgetSeeAll', defaultMessage: 'See all' }),
    widgetTotal: defineMessage({ id: 'panneau.app.widgetTotal', defaultMessage: 'Total' }),
    widgetOther: defineMessage({ id: 'panneau.app.widgetOther', defaultMessage: 'Other' }),
    widgetAlert: defineMessage<{ value: string; label: string }>({
        id: 'panneau.app.widgetAlert',
        defaultMessage: '{value} {label}',
    }),
    widgetNoChange: defineMessage({
        id: 'panneau.app.widgetNoChange',
        defaultMessage: 'No change',
    }),
    widgetChangeDays: defineMessage<{ change: string; days: number }>({
        id: 'panneau.app.widgetChangeDays',
        defaultMessage: '{change} from the previous {days} days',
    }),
    widgetChangeMonth: defineMessage<{ change: string }>({
        id: 'panneau.app.widgetChangeMonth',
        defaultMessage: '{change} from the same days last month',
    }),
    widgetChangeYear: defineMessage<{ change: string }>({
        id: 'panneau.app.widgetChangeYear',
        defaultMessage: '{change} from the 12 months before',
    }),
    widgetChangePrevious: defineMessage<{ change: string }>({
        id: 'panneau.app.widgetChangePrevious',
        defaultMessage: '{change} from the previous period',
    }),
    widgetTrend: defineMessage<{ first: string; last: string }>({
        id: 'panneau.app.widgetTrend',
        defaultMessage: 'Trend: from {first} to {last}',
    }),
    widgetColumnChange: defineMessage({
        id: 'panneau.app.widgetColumnChange',
        defaultMessage: 'Change',
    }),
    widgetColumnAlerts: defineMessage({
        id: 'panneau.app.widgetColumnAlerts',
        defaultMessage: 'Alerts',
    }),
    widgetColumnTrend: defineMessage({
        id: 'panneau.app.widgetColumnTrend',
        defaultMessage: 'Trend',
    }),
    widgetUntitled: defineMessage<{ id: string }>({
        id: 'panneau.app.widgetUntitled',
        defaultMessage: 'Item {id}',
    }),
    summary: defineMessage({ id: 'panneau.app.summary', defaultMessage: 'Summary' }),
    period: defineMessage({ id: 'panneau.app.period', defaultMessage: 'Period' }),
    period7d: defineMessage({ id: 'panneau.app.period7d', defaultMessage: '7 days' }),
    period30d: defineMessage({ id: 'panneau.app.period30d', defaultMessage: '30 days' }),
    period90d: defineMessage({ id: 'panneau.app.period90d', defaultMessage: '90 days' }),
    periodMonth: defineMessage({ id: 'panneau.app.periodMonth', defaultMessage: 'This month' }),
    periodYear: defineMessage({ id: 'panneau.app.periodYear', defaultMessage: '12 months' }),
    periodAppliesTo: defineMessage<{ widgets: string }>({
        id: 'panneau.app.periodAppliesTo',
        defaultMessage: 'For {widgets}',
    }),
    showList: defineMessage({ id: 'panneau.app.showList', defaultMessage: 'Show the list' }),
    showListItems: defineMessage<{ count: number; singular: string; plural: string }>({
        id: 'panneau.app.showListItems',
        defaultMessage:
            '{count, plural, =0 {Show the list} one {Show # {singular}} other {Show the # {plural}}}',
    }),
    usagesNotCreated: defineMessage({
        id: 'panneau.app.usagesNotCreated',
        defaultMessage: 'Where it is used shows once it is created.',
    }),
    usagesNone: defineMessage({
        id: 'panneau.app.usagesNone',
        defaultMessage: 'Not used anywhere',
    }),
    usagesLoading: defineMessage({
        id: 'panneau.app.usagesLoading',
        defaultMessage: 'Loading where it is used…',
    }),
    usagesSourceWithFilter: defineMessage<{ resource: string; filter: string }>({
        id: 'panneau.app.usagesSourceWithFilter',
        defaultMessage: '{resource} ({filter})',
    }),
    usagesCount: defineMessage<{ count: number; singular: string; plural: string }>({
        id: 'panneau.app.usagesCount',
        defaultMessage: '{count, plural, one {# {singular}} other {# {plural}}}',
    }),
    usagesSeeAll: defineMessage<{ count: number; source: string }>({
        id: 'panneau.app.usagesSeeAll',
        defaultMessage: 'See all {count} {source}',
    }),
    usagesSeeAllUncounted: defineMessage<{ source: string }>({
        id: 'panneau.app.usagesSeeAllUncounted',
        defaultMessage: 'See all {source}',
    }),
    usagesFailed: defineMessage<{ source: string }>({
        id: 'panneau.app.usagesFailed',
        defaultMessage: '{source} couldn’t be loaded.',
    }),
    usagesRetry: defineMessage({ id: 'panneau.app.usagesRetry', defaultMessage: 'Retry' }),
    /** The help button of a resource (decision 0134), in the header of its list and its form. */
    resourceHelp: defineMessage<{ resource: string }>({
        id: 'panneau.app.resourceHelp',
        defaultMessage: 'Help: {resource}',
    }),
    /** Guided flows (decision 0132): their page, and the places that start them. */
    flowsGroup: defineMessage({ id: 'panneau.app.flowsGroup', defaultMessage: 'Flows' }),
    flowStart: defineMessage({ id: 'panneau.app.flowStart', defaultMessage: 'Start' }),
    flowStartOver: defineMessage({ id: 'panneau.app.flowStartOver', defaultMessage: 'Start over' }),
    /** Continues the user's open run of a flow, at its current step. */
    flowContinueAt: defineMessage<{ number: number; total: number }>({
        id: 'panneau.app.flowContinueAt',
        defaultMessage: 'Continue · Step {number} of {total}',
    }),
    flowContinueNamed: defineMessage<{ flow: string; number: number; total: number }>({
        id: 'panneau.app.flowContinueNamed',
        defaultMessage: 'Continue: {flow} · Step {number} of {total}',
    }),
    /** The menu of the flows next to the create button of a list. */
    flowMore: defineMessage({ id: 'panneau.app.flowMore', defaultMessage: 'More ways to create' }),
    flowStarting: defineMessage({ id: 'panneau.app.flowStarting', defaultMessage: 'Starting…' }),
    flowStartFailed: defineMessage({
        id: 'panneau.app.flowStartFailed',
        defaultMessage: 'The flow couldn’t start.',
    }),
    flowResumeTitle: defineMessage({
        id: 'panneau.app.flowResumeTitle',
        defaultMessage: 'You already started this',
    }),
    flowResumeText: defineMessage<{ number: number; total: number; step: string }>({
        id: 'panneau.app.flowResumeText',
        defaultMessage:
            'It is at step {number} of {total} · {step}. Continue where you left off, or start over: what was already saved stays.',
    }),
    flowStepAnnounced: defineMessage<{ number: number; total: number; step: string }>({
        id: 'panneau.app.flowStepAnnounced',
        defaultMessage: 'Step {number} of {total}: {step}',
    }),
    flowFinishLater: defineMessage({
        id: 'panneau.app.flowFinishLater',
        defaultMessage: 'Finish later',
    }),
    flowCancel: defineMessage({ id: 'panneau.app.flowCancel', defaultMessage: 'Cancel' }),
    flowCancelTitle: defineMessage<{ flow: string }>({
        id: 'panneau.app.flowCancelTitle',
        defaultMessage: 'Cancel “{flow}”?',
    }),
    flowCancelText: defineMessage({
        id: 'panneau.app.flowCancelText',
        defaultMessage: 'These were already saved. Keep them as they are, or delete them.',
    }),
    flowCancelTextKeep: defineMessage({
        id: 'panneau.app.flowCancelTextKeep',
        defaultMessage: 'These were already saved, and stay as they are.',
    }),
    flowKeep: defineMessage({ id: 'panneau.app.flowKeep', defaultMessage: 'Keep them' }),
    flowDelete: defineMessage({ id: 'panneau.app.flowDelete', defaultMessage: 'Delete them' }),
    flowStay: defineMessage({ id: 'panneau.app.flowStay', defaultMessage: 'Back to the flow' }),
    flowCancelFailed: defineMessage({
        id: 'panneau.app.flowCancelFailed',
        defaultMessage: 'The flow couldn’t be cancelled.',
    }),
    flowCancelled: defineMessage<{ flow: string }>({
        id: 'panneau.app.flowCancelled',
        defaultMessage: '“{flow}” was cancelled.',
    }),
    flowCancelledRun: defineMessage({
        id: 'panneau.app.flowCancelledRun',
        defaultMessage: 'This run of the flow was cancelled.',
    }),
    flowFinishedTitle: defineMessage<{ flow: string }>({
        id: 'panneau.app.flowFinishedTitle',
        defaultMessage: '{flow}: done',
    }),
    flowFinishedText: defineMessage({
        id: 'panneau.app.flowFinishedText',
        defaultMessage: 'Every step is done.',
    }),
    flowSaved: defineMessage({ id: 'panneau.app.flowSaved', defaultMessage: 'Saved' }),
    flowSkippedSteps: defineMessage<{ steps: string }>({
        id: 'panneau.app.flowSkippedSteps',
        defaultMessage: 'Skipped: {steps}',
    }),
    flowDone: defineMessage({ id: 'panneau.app.flowDone', defaultMessage: 'Done' }),
    flowNotFound: defineMessage({
        id: 'panneau.app.flowNotFound',
        defaultMessage: 'This flow doesn’t exist, or you can’t start it.',
    }),
};
