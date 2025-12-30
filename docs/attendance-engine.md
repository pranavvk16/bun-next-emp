# Employee Nest - Attendance Engine

## Overview

The Attendance Engine handles time and attendance tracking. Key principle: **Facts are immutable, Status is derived.**

---

## Core Concepts

### Attendance Fact (Immutable Events)

```typescript
interface AttendanceFact {
    _id: ObjectId
    tenantId: ObjectId
    employeeId: ObjectId
    punchType: 'IN' | 'OUT'
    timestamp: Date
    source: 'BIOMETRIC' | 'MOBILE' | 'WEB' | 'MANUAL'
    location?: { latitude: number; longitude: number }
    addedBy?: ObjectId
    reason?: string
    createdAt: Date
    // NO updatedAt - facts are immutable
}
```

### Attendance Status (Derived Summary)

```typescript
interface AttendanceStatus {
    _id: ObjectId
    tenantId: ObjectId
    employeeId: ObjectId
    date: Date
    status: 'PRESENT' | 'ABSENT' | 'HALF_DAY' | 'LATE' | 'LEAVE' | 'HOLIDAY' | 'WEEK_OFF'
    firstPunch?: Date
    lastPunch?: Date
    totalMinutes?: number
    overtimeMinutes?: number
    isOverridden: boolean
    overriddenBy?: ObjectId
    overrideReason?: string
    originalStatus?: string
    policyId: ObjectId
    createdAt: Date
    updatedAt: Date
}
```

---

## Attendance Policy

```typescript
interface AttendancePolicy {
    _id: ObjectId
    tenantId: ObjectId
    name: string
    isDefault: boolean
    workHoursPerDay: number
    shiftStart: string // "09:00"
    shiftEnd: string // "18:00"
    lateGraceMinutes: number
    earlyDepartureGraceMinutes: number
    halfDayThresholdMinutes: number
    workingDays: number[] // [1,2,3,4,5] = Mon-Fri
    weekOffDays: number[] // [0,6] = Sun, Sat
    overtimeEnabled: boolean
}
```

---

## Processing Flow

```
PUNCH (Biometric/Mobile/Web)
         │
         ▼
   Create AttendanceFact (immutable)
         │
         ▼
   Trigger Status Calculation
         │
         ▼
   Apply Policy Rules
         │
         ▼
   Upsert AttendanceStatus
```

---

## API Endpoints

### Employee

```
POST   /api/attendance/punch          # Record punch
GET    /api/attendance/my             # My attendance
GET    /api/attendance/my/:date       # Specific date
```

### HR/Manager

```
GET    /api/attendance/team           # Team overview
POST   /api/attendance/override       # Override status
GET    /api/attendance/report         # Reports
```

---

## HR Override

When HR overrides a status:

1. Original status is preserved
2. New status is set
3. Override reason is recorded
4. Facts remain unchanged (immutable)

```typescript
// Override result
{
  status: "PRESENT",
  isOverridden: true,
  originalStatus: "ABSENT",
  overrideReason: "Biometric malfunction"
}
```

---

## Integration with Payroll

Attendance feeds into payroll:

- **LOP Days**: Absent days → salary deduction
- **Overtime Hours**: Extra hours → additional pay
- **Attendance Percentage**: For bonuses

---

## Best Practices

1. **Never modify facts** - Add correction facts instead
2. **Recalculate status** - Don't manually patch
3. **Track all overrides** - Preserve audit trail
4. **Use policies** - Centralize rules
