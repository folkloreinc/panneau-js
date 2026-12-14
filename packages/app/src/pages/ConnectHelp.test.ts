import { describe, expect, it } from 'vitest';

import { claudeCodeCommand, clientConfiguration, mcpServerName } from './ConnectHelp';

describe('mcpServerName', () => {
    it('names the server after the Panneau, in lowercase letters, digits and dashes', () => {
        expect(mcpServerName('Test site')).toBe('test-site');
        expect(mcpServerName('Éditions Été 2026!')).toBe('editions-ete-2026');
    });

    it('falls back to panneau when nothing is left', () => {
        expect(mcpServerName('  ✦ ✦ ')).toBe('panneau');
    });
});

describe('claudeCodeCommand', () => {
    it('adds the server over HTTP, with the token in a header', () => {
        expect(claudeCodeCommand('site', 'https://example.com/mcp', 'abc')).toBe(
            'claude mcp add --transport http site https://example.com/mcp --header "Authorization: Bearer abc"',
        );
    });

    it('has no header without a token', () => {
        expect(claudeCodeCommand('site', 'https://example.com/mcp', null)).toBe(
            'claude mcp add --transport http site https://example.com/mcp',
        );
    });
});

describe('clientConfiguration', () => {
    it('is a Streamable HTTP server with the Authorization header', () => {
        expect(JSON.parse(clientConfiguration('site', 'https://example.com/mcp', 'abc'))).toEqual({
            mcpServers: {
                site: {
                    type: 'http',
                    url: 'https://example.com/mcp',
                    headers: { Authorization: 'Bearer abc' },
                },
            },
        });
    });

    it('has no headers without a token', () => {
        expect(JSON.parse(clientConfiguration('site', 'https://example.com/mcp', null))).toEqual({
            mcpServers: { site: { type: 'http', url: 'https://example.com/mcp' } },
        });
    });
});
