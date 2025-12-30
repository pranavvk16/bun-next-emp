# Employee Nest - Payroll Engine

## Overview

The Payroll Engine calculates employee compensation based on attendance, salary structures, and statutory compliance (India-specific). Key principle: **Payroll runs are immutable snapshots.**

---

## Core Concepts

### Salary Structure

Defines employee compensation components:

```typescript
interface SalaryStructure {
    _id: ObjectId
    tenantId: ObjectId
    employeeId: ObjectId

    // Effective period
    effectiveFrom: Date
    effectiveTo?: Date
    isActive: boolean

    // Gross salary
    grossSalary: number

    // Earnings
    earnings: {
        basic: number // Usually 40-50% of gross
        hra: number // House Rent Allowance
        conveyance: number
        medical: number
        specialAllowance: number
        otherAllowances: SalaryComponent[]
    }

    // Deductions
    deductions: {
        pf: number // Provident Fund
        esi: number // Employee State Insurance
        pt: number // Professional Tax
        tds: number // Tax Deducted at Source
        otherDeductions: SalaryComponent[]
    }

    // Net salary (calculated)
    netSalary: number

    createdAt: Date
    updatedAt: Date
}

interface SalaryComponent {
    name: string
    amount: number
    type: 'FIXED' | 'PERCENTAGE'
    percentageOf?: string // e.g., "basic"
}
```

---

### Payroll Run

A snapshot of payroll calculation for a pay period:

```typescript
interface PayrollRun {
    _id: ObjectId
    tenantId: ObjectId

    // Period
    month: number
    year: number

    // Status
    status: 'DRAFT' | 'PROCESSING' | 'COMPLETED' | 'APPROVED' | 'PAID'

    // Summary
    totalEmployees: number
    totalGross: number
    totalDeductions: number
    totalNet: number

    // Individual results
    results: PayrollResult[]

    // Approval
    approvedBy?: ObjectId
    approvedAt?: Date

    // Metadata
    createdBy: ObjectId
    createdAt: Date
    updatedAt: Date
}
```

---

### Payroll Result

Individual employee payroll calculation:

```typescript
interface PayrollResult {
    employeeId: ObjectId
    employeeName: string
    employeeCode: string
    department: string

    // Attendance impact
    workingDays: number
    presentDays: number
    absentDays: number
    lopDays: number

    // Earnings
    earnings: {
        basic: number
        hra: number
        conveyance: number
        medical: number
        specialAllowance: number
        overtime: number
        bonus: number
        arrears: number
        otherEarnings: PayrollComponent[]
        totalEarnings: number
    }

    // Deductions
    deductions: {
        pf: number
        esi: number
        pt: number
        tds: number
        lop: number
        advances: number
        loans: number
        otherDeductions: PayrollComponent[]
        totalDeductions: number
    }

    // Net
    grossSalary: number
    netSalary: number

    // Status
    status: 'CALCULATED' | 'ADJUSTED' | 'FINALIZED'
}
```

---

## Calculation Flow

```
┌─────────────────────────────────────────────────────────────┐
│                   PAYROLL CALCULATION                        │
└──────────────────────────┬──────────────────────────────────┘
                           │
    ┌──────────────────────┼──────────────────────┐
    │                      │                      │
    ▼                      ▼                      ▼
┌─────────┐         ┌─────────────┐        ┌───────────┐
│Attendance│         │   Salary    │        │ Statutory │
│  Data    │         │  Structure  │        │   Rules   │
└────┬────┘         └──────┬──────┘        └─────┬─────┘
     │                     │                      │
     └──────────────┬──────┴──────────────────────┘
                    │
                    ▼
           ┌───────────────┐
           │  CALCULATE    │
           │  - LOP        │
           │  - Earnings   │
           │  - Deductions │
           │  - Net Pay    │
           └───────┬───────┘
                   │
                   ▼
           ┌───────────────┐
           │ PayrollResult │
           └───────────────┘
```

---

## LOP Calculation

Loss of Pay based on attendance:

```typescript
function calculateLOP(
    salary: SalaryStructure,
    attendance: AttendancePayrollData,
    workingDaysInMonth: number
): number {
    const { absentDays, halfDays } = attendance
    const lopDays = absentDays + halfDays * 0.5

    // Per-day salary
    const perDaySalary = salary.grossSalary / workingDaysInMonth

    // LOP amount
    return lopDays * perDaySalary
}
```

---

## India Statutory Compliance

### Provident Fund (PF)

```typescript
// Employee: 12% of Basic
// Employer: 12% of Basic (8.33% EPS + 3.67% EPF)
const PF_EMPLOYEE_RATE = 0.12
const PF_EMPLOYER_RATE = 0.12
const PF_WAGE_CEILING = 15000 // Monthly limit

function calculatePF(basic: number): { employee: number; employer: number } {
    const pfWage = Math.min(basic, PF_WAGE_CEILING)
    return {
        employee: Math.round(pfWage * PF_EMPLOYEE_RATE),
        employer: Math.round(pfWage * PF_EMPLOYER_RATE),
    }
}
```

### ESI (Employee State Insurance)

```typescript
// Applicable if gross <= 21000
// Employee: 0.75%
// Employer: 3.25%
const ESI_CEILING = 21000
const ESI_EMPLOYEE_RATE = 0.0075
const ESI_EMPLOYER_RATE = 0.0325

function calculateESI(gross: number): { employee: number; employer: number } | null {
    if (gross > ESI_CEILING) return null

    return {
        employee: Math.round(gross * ESI_EMPLOYEE_RATE),
        employer: Math.round(gross * ESI_EMPLOYER_RATE),
    }
}
```

### Professional Tax (PT)

State-specific. Example for Karnataka:

```typescript
function calculatePT_Karnataka(gross: number): number {
    if (gross <= 15000) return 0
    if (gross <= 25000) return 200
    return 200 // Max 200/month in Karnataka
}
```

### TDS (Tax Deducted at Source)

Based on income tax slabs (Old vs New regime).

---

## API Endpoints

```
POST   /api/payroll/run                    # Initiate payroll run
GET    /api/payroll/run/:id                # Get payroll run details
PUT    /api/payroll/run/:id/approve        # Approve payroll
GET    /api/payroll/employee/:id/:month    # Employee payslip
GET    /api/payroll/report/:month          # Monthly report
```

---

## Payroll Workflow

```
1. DRAFT      → Initial calculation
2. PROCESSING → Adjustments being made
3. COMPLETED  → All calculations finalized
4. APPROVED   → Management approved
5. PAID       → Disbursement completed
```

---

## Reports

### Monthly Payroll Summary

- Total gross, deductions, net
- Statutory contributions (PF, ESI, PT)
- Department-wise breakdown

### Payslip

- Employee earnings breakdown
- Deductions with details
- Net pay
- YTD totals

### Statutory Reports

- PF ECR (Electronic Challan cum Return)
- ESI Monthly Contribution
- PT Monthly Statement

---

## Best Practices

1. **Freeze attendance before payroll** - Lock attendance for the period
2. **Immutable payroll runs** - Once approved, create new run for corrections
3. **Audit trail** - Track all changes with timestamps
4. **Preview before finalize** - Always show preview first
5. **Separate calculation from disbursement** - Calculate first, pay later
