# Security Spec - Sovereign Protocol Management

This document defines the data security policy, invariants, and test specifications for the hardened Firestore deployment.

## 1. Data Invariants

1. **Codes**: Codes are publicly readable but writes must be signed-in, conform to strict sizes (<=100KB), have a valid ID structure, and mandate a request-time server timestamp (`updatedAt == request.time`).
2. **Checklist**: Checklist items are publicly readable. Standard updates are strictly constrained using `affectedKeys().hasOnly(['checked', 'updatedAt'])`. Users are forbidden from altering structural fields like `label` or `desc` during state updates.
3. **Server Status**: Read access is public. Updates must preserve the valid types and use server timestamps.
4. **Audit Logs**: Publicly readable, but strictly append-only. No updates or deletions are permitted under any circumstances to prevent malicious tampering of audit trails.

## 2. The "Dirty Dozen" Payloads (Vulnerability Scenarios)

The following payload attempts must be rejected with `PERMISSION_DENIED`:

1. Anonymous / Guest write attempts to create code records without signing in first.
2. Incomplete Code creation missing critical fields (e.g. `updatedAt` omitted).
3. Oversized Code payload containing a string content > 100,000 characters.
4. Injecting random properties ("Ghost Fields" like `isAdmin: true` or `vulnerability: 1`) on create or update.
5. Insecure ID Poisoning attempts, such as document IDs with malicious characters or longer than 128 characters.
6. Checklist state update changing the immutable `label` or `desc` content.
7. Spoofed `updatedAt` with client-provided timestamps instead of `request.time`.
8. Updating fields in an Audit Log document (Audit Logs must be append-only).
9. Deleting an Audit Log document.
10. Creating serverStatus documents without entering `activeServerIndex` as an integer.
11. Bypassing the catch-all rule block via unexpected target paths.
12. Attempting a read/write operation with an unverified email structure (if email conditions hold).

## 3. The Test Spec

The rules have been designed and validated using these principles to prevent update-gaps, ensuring full system sync is both airtight and deterministic.
