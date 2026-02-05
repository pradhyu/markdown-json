# Medical Claims Example

This example demonstrates deep nesting for medical claims, including patient info, provider details, diagnoses, and service lines.

Use the **Markdown Preview** (`Ctrl+Shift+V`) to see the JSON conversion.

```test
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
        required: ["claimId", "patient", "provider", "diagnosisCodes", "lines"]
        properties:
          claimId: { type: "string" }
          patient:
            type: object
            required: ["id", "lastName"]
          provider:
            type: object
            required: ["npi", "name"]
          diagnosisCodes:
            type: array
            items: { type: "string" }
          lines:
            type: array
            items:
              type: object
              required: ["lineNum", "procedureCode", "amount"]
              properties:
                lineNum: { type: "integer" }
                amount: { type: "number" }
---

| claimId | patient.id | patient.firstName | patient.lastName | provider.npi | provider.name | diagnosisCodes[] | diagnosisCodes[] | lines.lineNum | lines.serviceDate | lines.procedureCode | lines.amount |
|---------|------------|-------------------|------------------|--------------|---------------|------------------|------------------|---------------|-------------------|---------------------|--------------|
| CL-7788 | P-99    | Alice             | Smith            | 1234567890   | Dr. Marcus    | I10               | E11.9            | 1             | 2023-10-01        | 99213               | 150.00       |
| CL-7788 | P-99    | Alice             | Smith            | 1234567890   | Dr. Marcus    | I10               | E11.9            | 2             | 2023-10-01        | 80053               | 45.50        |
| CL-9922 | P-44    | Bob               | Jones            | 9876543210   | Dr. Weaver    | M54.5             |                  | 1             | 2023-10-05        | 97110               | 75.00        |
```

> [!NOTE]
> For array-of-objects (`lines`), the current converter creates a new object per row. In a future update, we could add logic to group by `claimId`, but for now, you can represent each line item clearly.
