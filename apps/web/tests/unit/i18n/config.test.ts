import {
  isSupportedLanguage,
  namespaces,
  supportedLanguages,
} from '@/i18n/config'
import { resources } from '@/i18n/resources'

function collectKeys(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([key, value]) => {
    const path = prefix ? `${prefix}.${key}` : key
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      return collectKeys(value as Record<string, unknown>, path)
    }
    return [path]
  })
}

describe('isSupportedLanguage', () => {
  it.each(['en', 'es', 'fil', 'ja', 'ko'])(
    'returns true for %s',
    (language) => {
      // Act & Assert
      expect(isSupportedLanguage(language)).toBe(true)
    },
  )

  it('returns false for unsupported language codes', () => {
    // Act & Assert
    expect(isSupportedLanguage('fr')).toBe(false)
  })

  it.each([null, undefined, 42, true, {}, ['en']])(
    'returns false for non-string value %p',
    (value) => {
      // Act & Assert
      expect(isSupportedLanguage(value)).toBe(false)
    },
  )
})

describe('translation resources parity', () => {
  for (const language of supportedLanguages) {
    if (language === 'en') continue

    for (const namespace of namespaces) {
      it(`${language}/${namespace} matches all keys from en/${namespace}`, () => {
        const expectedKeys = collectKeys(resources.en[namespace]).sort()
        const actualKeys = collectKeys(resources[language][namespace]).sort()

        expect(actualKeys).toEqual(expectedKeys)
      })
    }
  }
})
