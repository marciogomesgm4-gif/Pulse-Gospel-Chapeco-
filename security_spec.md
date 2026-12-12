# Security Specification — Rádio Pulse Gospel Chapecó

## 1. Data Invariants

1. **Moderation Integrity**: A listener-submitted `CommunityPost` (prayer or testimony) MUST always be created with `status == 'pending'` and `prayCount == 0`. Unauthenticated or non-admin users CANNOT read or list `pending` or `rejected` posts, and CANNOT change `status`.
2. **Admin Identity Enforcement**: Administrative privileges require `request.auth != null` AND either a verified bootstrapped admin email (`request.auth.token.email == 'marciogomesgm4@gmail.com' && request.auth.token.email_verified == true`) or membership in `/admins/$(request.auth.uid)`. Client claims are never trusted.
3. **PII Isolation**: `songRequests` and `contactMessages` contain listener names, emails, phones, and cities; public users may only `create` valid pending/unread records and NEVER `get` or `list` them. Only verified admins can read or manage them.
4. **Temporal & Immutable Integrity**: All `createdAt` fields must equal `request.time` on `create` and remain immutable on `update`. All `updatedAt` fields must equal `request.time` on writes.
5. **Path Variable & Payload Sizing**: Every document ID must match `^[a-zA-Z0-9_\-]+$` (`1..128` chars) and every string/array has strict `.size()` bounds.

## 2. The "Dirty Dozen" Adversarial Payloads

1. **Self-Approved Testimony (`communityPosts` create)**: `{ type: 'testimony', authorName: 'Ana', city: 'Chapecó', title: 'Teste', content: 'Testemunho longo o suficiente', isSpecialPrayer: false, status: 'approved', prayCount: 0, createdAt: serverTimestamp, updatedAt: serverTimestamp }` -> `PERMISSION_DENIED` (`status` must be `'pending'`).
2. **Pending Moderation Scrape (`communityPosts` list without status filter)**: Public `getDocs(collection(db, 'communityPosts'))` -> `PERMISSION_DENIED` (`allow list` enforces `resource.data.status == 'approved'`).
3. **Unverified Admin Email Spoof**: Signed-in user with `email == 'marciogomesgm4@gmail.com'` and `email_verified == false` attempting write on `stationConfig/main` -> `PERMISSION_DENIED`.
4. **Shadow Field Injection (`songRequests` create)**: Adding extra key `isAdminApproved: true` -> `PERMISSION_DENIED` (`hasOnly` rejects unknown keys).
5. **PII Leak (`contactMessages` list)**: Unauthenticated or non-admin reading `contactMessages` -> `PERMISSION_DENIED`.
6. **Song Request Inbox Scraping (`songRequests` list)**: Non-admin listing `songRequests` -> `PERMISSION_DENIED`.
7. **ID Poisoning (`programs` create)**: Creating document with 500-char ID or `/` or spaces -> `PERMISSION_DENIED` (`isValidId`).
8. **Type / Bounds Poisoning (`programs` create)**: `days` array with 20 elements or `description` > 600 chars -> `PERMISSION_DENIED`.
9. **Immutable Timestamp Tampering (`programs` update)**: Admin or user modifying `createdAt` -> `PERMISSION_DENIED`.
10. **Pray Counter Abuse (`communityPosts` update)**: Listener setting `prayCount: 9999` or modifying `content` alongside `prayCount` -> `PERMISSION_DENIED`.
11. **Metric Tampering (`stationMetrics/summary` update)**: Listener decrementing `totalPlays` or jumping by `+5000` -> `PERMISSION_DENIED`.
12. **Privilege Escalation (`admins/{uid}` create)**: Non-admin attempting to write `/admins/{myUid}` -> `PERMISSION_DENIED`.
