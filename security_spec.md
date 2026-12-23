# Farm2Market Firestore Security Specification

## 1. Data Invariants
1. **Identity & Role Integrity**: Users may only register as `farmer` or `buyer`. Self-assignment of `admin` is forbidden; admin privileges are granted only via `/admins/{uid}` or verified runtime owner email.
2. **PII Isolation**: Email, phone numbers, and street addresses live strictly in `/users/{userId}` and `/orders/{orderId}` (readable only by owner, order counterparty, or admin). Public browsing uses `/farmerProfiles`, `/products`, and `/reviews` which contain zero private PII.
3. **Verification Gate**: Only admins may set `verified: true` on `/farmerProfiles/{farmerId}`.
4. **Order State Machine**: Buyers create orders strictly in `pending` status. Terminal states (`delivered`, `rejected`, `cancelled`) are immutable to non-admins.
5. **Chat Thread Isolation**: Messages under `/threads/{threadId}/messages/{messageId}` require parent thread lookup via `get()` confirming `request.auth.uid` is either `buyerId` or `farmerOwnerId` (or admin).
6. **Temporal Integrity**: All `createdAt` and `updatedAt` fields must equal `request.time` (server timestamps).
7. **ID & Size Hardening**: All document IDs match `^[a-zA-Z0-9_\-]+$` and are `<= 128` chars. All string fields enforce explicit max lengths.

## 2. Adversarial "Dirty Dozen" Payloads (All Rejected with PERMISSION_DENIED)
1. **Role Escalation**: Creating `/users/u1` with `role: "admin"` by non-admin.
2. **Profile Role Mutation**: Updating `/users/u1` to change `role` from `"buyer"` to `"admin"`.
3. **Self-Verification**: Creating `/farmerProfiles/f1` with `verified: true` by a farmer.
4. **Cross-User PII Read**: Reading `/users/otherUid` as a regular authenticated buyer.
5. **Spoofed Product Owner**: Creating `/products/p1` with `ownerId: "victimUid"`.
6. **Negative Price Injection**: Creating `/products/p1` with `pricePerUnit: -50`.
7. **Order Status Shortcut**: Buyer creating `/orders/o1` with `status: "delivered"`.
8. **Terminal Order Reopen**: Farmer updating a `delivered` order back to `pending`.
9. **Unauthorized Thread Snooping**: Third-party user reading `/threads/t1/messages/m1`.
10. **Shadow Field Injection**: Updating `/products/p1` with an extra field `isFeatured: true`.
11. **Unverified Admin Email Spoof**: Request with matching email string but `email_verified: false`.
12. **Client Timestamp Tampering**: Creating a review with backdated `createdAt`.
