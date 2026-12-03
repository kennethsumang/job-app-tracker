# @repo/biome-config

Shared [Biome](https://biomejs.dev) configuration for this workspace.

| Export                     | Use it for                                                                       |
| -------------------------- | -------------------------------------------------------------------------------- |
| `@repo/biome-config/base`  | Every package: formatting, the shared lint rules, and the files to ignore        |
| `@repo/biome-config/react` | React packages. Extends `base` and adds the React rules and CSS Modules parsing. |

## Using it in a package

Add the dependencies:

```json
"devDependencies": {
  "@biomejs/biome": "^2.6.9",
  "@repo/biome-config": "workspace:*"
}
```

Create a `biome.json` in the package. `"root": false` marks it as nested under the repository's root `biome.json`:

```json
{
  "$schema": "./node_modules/@biomejs/biome/configuration_schema.json",
  "root": false,
  "extends": ["@repo/biome-config/react"]
}
```

Put settings that only apply to one package, such as a different line width, in that package's `biome.json`. They take precedence over the shared config.
