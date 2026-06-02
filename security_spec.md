# Security Specification for Scribe Game Database

## 1. Data Invariants
- **Identity Lock**: A player can only write, read, or update their own profile document (`players/{userId}` where `userId` matches `request.auth.uid`).
- **Input Type & Boundary Safety**: Numeric stats like `level`, `xp`, `gold`, `hp`, `maxHp` must be positive integers. HP cannot exceed Max HP.
- **Timestamp Truth**: All sync tracking must utilize server-generated timestamps (`request.time`) for updates.
- **Self-Promotion Guard**: Users cannot elevate their stats, levels, or write mock achievements/badges without proper gameplay progress verification.

---

## 2. The "Dirty Dozen" Vulnerability Payloads (Threat Vectors)
We test these 12 malicious payloads to guarantee they return `PERMISSION_DENIED`:

1. **Identity Theft Create**: Attempting to create a profile under a different userId than the authenticated user.
2. **Anonymous Write**: Attempting to set or modify user profiles with an anonymous token (mandatory verified email).
3. **Ghost Fields Injection**: Injecting unsupported fields like `{ "isVipDeveloper": true }` to gain administrative access.
4. **Incorrect Stat Data Type**: Storing boolean values or large strings inside high-overflow fields (e.g., `{ "gold": "9999999999" }` or `{ "hp": true }`).
5. **Minus Stamina / Negative Resource Hack**: Writing negative numbers into stamina or coin limits to crash state computation (e.g., `{ "gold": -100 }`).
6. **Spoofed Creation Timestamp**: Sending a client-side timestamp (e.g., `{ "updatedAt": "2020-01-01T00:00:00Z" }`) instead of `request.time`.
7. **Identity Theft Update**: User A attempting to write directly to User B's record.
8. **Negative Max HP**: Attempting to set `maxHp` to 0 or negative.
9. **Level Skip Abuse**: Attempting to elevate level directly from level 1 to level 100 without intermediate steps or checks.
10. **Shadow Key-Hacking**: Submitting updates to immutable properties such as `userId` or first-created timestamps.
11. **Malicious ID injection**: Deploying a non-alphanumeric string profile (e.g., `userId` contains SQL/HTML injections) to cause DB layout leakage.
12. **Array Overflow Exploit**: Injecting a 10MB list of fake inventory items to trigger Denials of Wallet.

---

## 3. The Test Cases Draft Blueprint
All validation states are protected by defensive rule functions written in `firestore.rules`. Any bypass triggers instant rejection.
