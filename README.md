# Markdown to JSON (`markdown-json`)

A Visual Studio Code extension that converts structured **Markdown tables** and **YAML frontmatter** into deeply nested, type-inferred **JSON** — complete with **Ajv JSON Schema validation** and **live inline preview cards** directly inside VS Code's Markdown Preview.

![Side-by-side Markdown to JSON conversion in VS Code](images/side-by-side-conversion.png)

---

## Why `markdown-json`?

Authoring large nested JSON payloads by hand — such as API test fixtures, E2E test suites, healthcare claims, or configuration matrices — is verbose and error-prone. `markdown-json` lets you author structured datasets in clean, scannable Markdown tables and turn them into validated JSON with a single click or live in Markdown Preview.

---

## Features

* **One-Click Side-by-Side Conversion** — Convert any open Markdown document into formatted JSON in a side-by-side editor tab (`ViewColumn.Beside`) via the status bar button, Command Palette, or right-click menu.
* **Live Inline Markdown Preview (` ```test ` blocks)** — Extends VS Code's built-in Markdown Preview (`Ctrl+Shift+V` / `Cmd+Shift+V`) to render any ```` ```test ```` fenced block as an interactive card showing both the rendered Markdown table and its live JSON output.
* **Hierarchical Dot-Notation Mapping** — Column headers like `user.contact.email` or `config.auth.user.role` automatically expand into nested JSON objects.
* **Array Column Notation (`[]`)** — Append `[]` to column headers (e.g. `diagnosisCodes[]`, `meta.tags[]`) and repeat columns to accumulate values into JSON arrays.
* **Automatic Heading-to-Key Naming** — Preceding Markdown headings (`# User Tests`, `## Pharmacy Provider Info`) automatically name each table's JSON array in `camelCase` (`userTests`, `pharmacyProviderInfo`), falling back to `table1`, `table2`, etc.
* **YAML Frontmatter Global Defaults** — Define shared metadata or default properties in YAML frontmatter (`--- ... ---`); every generated row inherits a deep copy automatically.
* **Smart Type Inference** — Automatically converts booleans, numbers, `null` (empty cells), and inline JSON literals (`{...}`, `[...]`) into native JSON types.
* **Built-in JSON Schema Validation** — Embed a `schema:` block in YAML frontmatter to validate generated JSON with [Ajv](https://ajv.js.org/) and [`ajv-formats`](https://github.com/ajv-validator/ajv-formats) (`email`, `date`, `uri`, regex patterns, required fields, etc.).

---

## Screenshots & Workflows

### 1. Live Inline Markdown Preview (` ```test `)

Wrap Markdown tables (with optional YAML frontmatter defaults and schema) inside a ```` ```test ```` fenced code block and open VS Code's Markdown Preview (`Ctrl+Shift+V` / `Cmd+Shift+V`). The extension renders a stacked card containing the formatted **Markdown Content** and live **JSON Output**:

![Live inline Markdown Preview showing rendered table and JSON output](images/inline-preview.png)

### 2. JSON Schema Validation & Error Reporting

Include a `schema:` section in your YAML frontmatter to catch type mismatches, missing required fields, or pattern violations immediately:

* **In Markdown Preview:** Validation errors render in a red banner (`⚠️ ...`) directly beneath the JSON output card.
* **In Editor Conversion:** Running **Convert Markdown to JSON** displays a VS Code warning toast listing all Ajv validation errors with a **Show JSON Anyway** button so you can still inspect the raw output.

![JSON Schema validation error banner and VS Code warning notification](images/schema-validation.png)

---

## Usage

### Triggering Full-File Conversion

Open any `.md` file and use any of these three entry points:

| Trigger | Action |
| :--- | :--- |
| **Status Bar** | Click **`{} Markdown-JSON`** in the bottom-right status bar |
| **Command Palette** | Press `Ctrl+Shift+P` (`Cmd+Shift+P` on macOS) → **`Convert Markdown to JSON`** (`markdown-json.convert`) |
| **Editor Context Menu** | Right-click inside a Markdown file → **`Convert Markdown to JSON`** |

If the generated JSON passes schema validation (or no schema is defined), it opens immediately in a new untitled JSON editor beside your Markdown file.

### Live Inline Preview

In any Markdown file, wrap your frontmatter and tables in a ```` ```test ```` fence and open Markdown Preview (`Ctrl+Shift+V` / `Cmd+Shift+V`, or `Ctrl+K V` / `Cmd+K V` to preview to the side):

````markdown
```test
---
environment: "Staging"
---

# Users

| id | profile.name | roles[] | roles[] | active |
|----|--------------|---------|---------|--------|
| 1  | Alice        | admin   | editor  | true   |
```
````

---

## Conversion Rules & Syntax Reference

### Table Naming

Each Markdown table maps to a top-level array property in the resulting JSON object:

* If a heading (`#`–`######`) precedes the table, the heading text is converted to `camelCase` (e.g., `# User Tests` → `"userTests"`, `# Test Suite: Checkout Flow` → `"testSuiteCheckoutFlow"`).
* If no heading precedes a table, it defaults to `"table1"`, `"table2"`, etc.
* If a document contains YAML frontmatter and **no tables**, the frontmatter defaults are output directly as JSON.

### Dot Notation & Array Columns

| Column Header | Behavior | Example Cell(s) | Resulting JSON |
| :--- | :--- | :--- | :--- |
| `id` | Top-level property | `101` | `"id": 101` |
| `user.contact.email` | Nested object path | `john@example.com` | `"user": { "contact": { "email": "john@example.com" } }` |
| `tags[]` (repeated columns) | Appends each column value into an array | `tech` \| `electronics` | `"tags": ["tech", "electronics"]` |
| `meta.tags[]` | Nested array path | `urgent` \| `high-impact` | `"meta": { "tags": ["urgent", "high-impact"] }` |

### Automatic Type Inference

Cell values are trimmed and parsed in the following order:

| Cell Value | Parsed JSON Type | Example Output |
| :--- | :--- | :--- |
| *(empty cell)* | `null` | `null` |
| `true` / `false` *(case-insensitive)* | `boolean` | `true` / `false` |
| Valid numeric literal | `number` | `42`, `75.5`, `150` |
| Valid JSON object or array (`{...}`, `[...]`) | `object` / `array` | `{"a": 1}`, `[1, 2]` |
| Anything else | `string` | `"CL-7788"` |

### YAML Frontmatter Defaults & Schema

Any keys in the leading YAML frontmatter block (`--- ... ---`) are deep-cloned into every converted row — except the reserved `schema` key, which is extracted for Ajv validation and excluded from the JSON output:

```yaml
---
claimType: "Professional"
sourceSystem: "LegacyClaims"
schema:
  type: object
  required: ["claims"]
  properties:
    claims:
      type: array
      items:
        type: object
        required: ["claimId", "patient"]
        properties:
          claimId: { type: "string" }
          patient:
            type: object
            required: ["id", "lastName"]
---
```

---

## Bundled Examples

Explore the ready-to-run examples in the [`examples/`](examples/) directory (open any of them and press `Ctrl+Shift+V` / `Cmd+Shift+V`):

| File | Demonstrates |
| :--- | :--- |
| [`examples/test-examples.md`](examples/test-examples.md) | Multiple tables, frontmatter defaults, dot-notation nesting, `[]` arrays, type inference, and schema validation |
| [`examples/preview-test.md`](examples/preview-test.md) | Minimal live inline ```` ```test ```` preview with passing and failing schema blocks |
| [`examples/test-validation-failure.md`](examples/test-validation-failure.md) | Ajv JSON Schema error reporting for invalid column types |
| [`examples/complex-test-suite.md`](examples/complex-test-suite.md) | Multi-table deeply nested E2E test suite (`config.auth.user.role`, `steps.*`, `assertions.*`) |
| [`examples/medical-claim-example.md`](examples/medical-claim-example.md) | Healthcare medical claims with patient, provider, diagnosis code arrays, and service lines |
| [`examples/rx-claim-ncpdp.md`](examples/rx-claim-ncpdp.md) | NCPDP D.0 pharmacy Rx claims with regex pattern validation and multi-segment tables |

---

## Requirements & Extension Settings

* **VS Code:** `>= 1.75.0`
* **Settings:** This extension works out of the box with zero configuration — no custom VS Code settings are required.

---

## Local Development

```bash
# 1. Install dependencies
npm install

# 2. Type-check, lint, and bundle with esbuild
npm run compile

# 3. Watch mode for active development
npm run watch

# 4. Run tests
npm test

# 5. Build production bundle
npm run package
```

Press **`F5`** in VS Code to launch an Extension Development Host with the extension loaded.

### Project Architecture

* [`src/extension.ts`](src/extension.ts) — Extension activation, status bar item (`{} Markdown-JSON`), `markdown-json.convert` command registration, side-by-side JSON document opener, and `extendMarkdownIt` plugin for ```` ```test ```` preview cards.
* [`src/converter.ts`](src/converter.ts) — `MarkdownToJsonConverter` engine powered by `markdown-it`, `js-yaml`, `lodash`, `ajv`, and `ajv-formats`.

---

## Known Limitations

* **Row-per-object mapping:** Each row in a Markdown table produces one object in that table's array. Grouping multiple rows into nested arrays of objects by a shared key (e.g., grouping multiple claim service lines by `claimId`) is not yet automatic — you can represent segments in separate tables and merge downstream (e.g., with `jq`).

---

## Release Notes

### 0.0.1

* Initial release of **Markdown to JSON** (`markdown-json`):
  * Markdown table-to-JSON conversion with `camelCase` heading naming, dot-notation nesting, `[]` array columns, and automatic type inference.
  * YAML frontmatter global defaults and Ajv (`ajv-formats`) JSON Schema validation.
  * Status bar button, Command Palette command, and Markdown editor context menu.
  * Built-in `markdown-it` preview plugin for live ```` ```test ```` cards.
