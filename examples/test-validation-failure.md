# Validation Failure Example

This file demonstrates how **JSON Schema Validation** errors are reported in the preview.

```test
---
schema:
  type: object
  properties:
    invalidTable:
      type: array
      items:
        type: object
        properties:
          id: { type: "number" }
---

# Invalid Table

| id | message |
|----|---------|
| 1  | This is valid |
| not-a-number | This will fail validation |
```
