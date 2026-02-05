# General Examples

This file demonstrates **hierarchical mapping** using dot notation, **type inference**, and **array support**.

```test
---
testSuite: "Advanced API Testing"
version: 1.0
author: "Antigravity"
schema:
  type: object
  required: ["userTests", "productTests"]
  properties:
    userTests:
      type: array
      items:
        type: object
        required: ["id", "user"]
        properties:
          id: { type: "integer" }
          user:
            type: object
            required: ["first_name", "last_name"]
---

# User Tests

| id | user.first_name | user.last_name | user.contact.email | active |
|----|-----------------|----------------|--------------------|--------|
| 101| John            | Doe            | john@example.com   | true   |
| 102| Jane            | Smith          | jane@example.com   | false  |

# Product Tests

| sku | name | categories[] | price |
|-----|------|--------------|-------|
| P-001 | Laptop | tech       | 1200  |
| P-001 | Laptop | electronics| 1200  |
| P-002 | Mouse  | peripheral | 25    |

# Nested Metadata

| meta.tags[] | meta.tags[] | meta.priority |
|-------------|-------------|---------------|
| urgent      | high-impact | 1             |
| internal    | low-risk    | 3             |
```
