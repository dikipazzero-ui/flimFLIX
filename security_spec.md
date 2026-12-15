# CINEFLIX Firestore Security Specification

## 1. Data Invariants
1. **Strict Ownership & PII Isolation**: `/users/{userId}` contains user email and subscription metadata; only the verified authenticated owner (`request.auth.uid == userId && request.auth.token.email_verified == true`) can `get`, `create`, or `update` their own profile. Blanket `list` on `/users` is forbidden.
2. **Subcollection Gate**: All user subcollections (`history`, `watchlist`, `likes`, `tickets`) enforce `isOwner(userId)`, `isValidId()` on path variables, `ownerId == request.auth.uid`, and explicit `resource.data.ownerId == request.auth.uid` on `allow list`.
3. **Temporal & Immutability Integrity**: All `createdAt`, `updatedAt`, `lastWatchedAt`, `addedAt`, `likedAt`, and `purchasedAt` timestamps must equal `request.time`. `createdAt` and `uid`/`ownerId` are immutable after creation.
4. **Immutable Ticket Receipts**: `tickets` documents cannot be modified or deleted once created (`allow update, delete: if false`).

## 2. Dirty Dozen Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated read of `/users/userA`.
2. Authenticated `userB` attempting `get` on `/users/userA` (PII leak test).
3. Unverified email (`email_verified: false`) attempting to create `/users/userA`.
4. `userA` attempting `list` on `/users` collection.
5. `userA` creating `/users/userA` with `uid: "userB"` (Identity spoofing).
6. `userA` creating `/users/userA` with a shadow field `isAdmin: true` (Shadow update test).
7. `userA` updating `/users/userA` to change `createdAt` or `uid` (Immutable field test).
8. `userA` creating `/users/userA/history/invalid$$id` (ID poisoning test).
9. `userA` creating `/users/userA/history/id-1` with client-forged `lastWatchedAt` != `request.time`.
10. `userA` updating `/users/userA/tickets/t1` to alter `amountIdr` or `ticketType` (Immutable receipt test).
11. `userA` creating `/users/userA/tickets/t1` with `amountIdr: 0` or `status: "free"` (Enum & bounds test).
12. `userB` attempting `list` or `delete` on `/users/userA/history`.
