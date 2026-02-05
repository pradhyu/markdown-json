# Preview Test

This file demonstrates the new **inline preview** feature. Anything inside a ` ```test ` block will be converted to JSON and displayed directly in the preview.

```test
---
schema:
  type: object
  properties:
    id: { type: "number" }
---

| id | name |
|----|------|
| 1  | Alice|
| 2  | Bob  |
```

## Validation Error Example

```test
---
schema:
  type: object
  properties:
    id: { type: "number" }
---

| id | name |
|----|------|
| abc| Error|
```
