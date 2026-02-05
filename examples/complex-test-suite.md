# Test Suite Example

This example demonstrates extreme nesting for a test suite definition. Open the **Markdown Preview** (`Ctrl+Shift+V`) to see the JSON conversion.

```test
---
project: "E-Commerce Core"
environment: "Staging"
global_config:
  timeout: 5000
  retries: 3
schema:
  type: object
  properties:
    testSuite:
      type: array
      items:
        type: object
        required: ["metadata", "steps"]
        properties:
          metadata:
            type: object
            required: ["id", "priority"]
          steps:
            type: array
            items:
              type: object
              required: ["order", "action"]
---

# Test Suite: Checkout Flow

| metadata.id | metadata.title | metadata.priority | config.auth.type | config.auth.user.role | config.browser.viewport |
|-------------|----------------|-------------------|------------------|-----------------------|-------------------------|
| TC-001      | Login to App   | High              | OAuth2           | Admin                 | 1920x1080               |
| TC-002      | Add Item       | Medium            | Basic            | Customer              | 1280x720                |

# Setup Steps

| metadata.id | steps.order | steps.action | steps.data.input | steps.expected.code |
|-------------|-------------|--------------|------------------|---------------------|
| TC-001      | 1           | CLICK        | #login-btn       | 200                 |
| TC-001      | 2           | TYPE         | user@example.com | 200                 |
| TC-002      | 1           | NAVIGATE     | /products        | 200                 |

# Verification Checks

| metadata.id | assertions.type | assertions.path | assertions.value |
|-------------|-----------------|-----------------|------------------|
| TC-001      | EQUALS          | response.status | SUCCESS          |
| TC-001      | CONTAINS        | user.name       | John             |
| TC-002      | ELEMENT_VISIBLE | #cart-icon      | true             |
```
