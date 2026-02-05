# NCPDP RX Claims Example

This example mimics the **NCPDP D.0** standard structure using hierarchical JSON mapping. Open the **Markdown Preview** (`Ctrl+Shift+V`) to see the JSON conversion.

```test
---
standard: "NCPDP D.0"
transactionType: "B1"
schema:
  type: object
  required: ["rxClaims"]
  properties:
    rxClaims:
      type: array
      items:
        type: object
        required: ["header", "insurance", "patient", "claim"]
        properties:
          header:
            type: object
            required: ["bin", "pcn"]
          patient:
            type: object
            properties:
              dob: { type: "string", pattern: "^\\d{8}$" }
          claim:
            type: object
            properties:
              ndc: { type: "string" }
              quantity: { type: "number" }
              daysSupply: { type: "integer" }
---

| header.bin | header.pcn | header.transactionCode | insurance.groupId | insurance.cardholderId | patient.firstName | patient.lastName | patient.dob | claim.ndc | claim.quantity | claim.daysSupply | claim.daw |
|------------|------------|------------------------|-------------------|------------------------|-------------------|------------------|-------------|-----------|----------------|------------------|-----------|
| 610014     | ABC        | B1                     | RX1234            | 998877665              | Jane              | Doe              | 19850101    | 00002345601| 30             | 30               | 0         |
| 610014     | ABC        | B1                     | RX1234            | 112233445              | John              | Smith            | 19700515    | 00456012301| 60             | 30               | 1         |

## Pharmacy Provider Info

| header.bin | provider.npi | provider.name | provider.phone |
|------------|--------------|---------------|----------------|
| 610014     | 1992288334   | HealthMart RX | 555-0199       |
```

> [!TIP]
> This format allows you to define different segments of the NCPDP message in separate tables and then use a tool like `jq` to merge them by `bin` or `cardholderId` if needed.
