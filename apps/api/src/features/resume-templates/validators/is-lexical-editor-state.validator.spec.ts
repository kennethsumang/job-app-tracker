import { isValidLexicalEditorState } from './is-lexical-editor-state.validator';

describe('isValidLexicalEditorState', () => {
  const validState = {
    root: {
      type: 'root',
      children: [
        {
          type: 'paragraph',
          children: [{ type: 'text', text: 'Hello world', version: 1 }],
          version: 1,
        },
      ],
      direction: 'ltr',
      format: '',
      indent: 0,
      version: 1,
    },
  };

  it('accepts a valid serialized Lexical editor state', () => {
    expect(isValidLexicalEditorState(validState)).toBe(true);
  });

  it('rejects non-object values, null, and arrays', () => {
    expect(isValidLexicalEditorState(null)).toBe(false);
    expect(isValidLexicalEditorState(undefined)).toBe(false);
    expect(isValidLexicalEditorState('string')).toBe(false);
    expect(isValidLexicalEditorState([])).toBe(false);
  });

  it('rejects objects missing a valid root node or children array', () => {
    expect(isValidLexicalEditorState({})).toBe(false);
    expect(isValidLexicalEditorState({ root: { type: 'paragraph', children: [] } })).toBe(false);
    expect(isValidLexicalEditorState({ root: { type: 'root', children: 'not-array' } })).toBe(false);
  });

  it('rejects prototype pollution keys', () => {
    const malicious = JSON.parse('{"root":{"type":"root","children":[{"constructor":{"bad":true}}]}}');
    expect(isValidLexicalEditorState(malicious)).toBe(false);
  });

  it('rejects excessively nested structures', () => {
    let deep: Record<string, unknown> = { type: 'text', text: 'leaf' };
    for (let i = 0; i < 25; i++) {
      deep = { type: 'element', children: [deep] };
    }
    expect(isValidLexicalEditorState({ root: { type: 'root', children: [deep] } })).toBe(false);
  });

  it('rejects payloads exceeding 80 KB serialized', () => {
    const oversized = {
      root: {
        type: 'root',
        children: [{ type: 'text', text: 'a'.repeat(85_000) }],
      },
    };
    expect(isValidLexicalEditorState(oversized)).toBe(false);
  });
});
