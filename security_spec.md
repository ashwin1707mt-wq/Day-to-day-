# Survey Creator Security Specification

## 1. Data Invariants
1. **Identity Integrity**: Every `/surveys/{surveyId}` document must have `ownerId == request.auth.uid` on creation, and `ownerId` + `id` + `createdAt` remain strictly immutable on updates.
2. **Verified Creator Access**: Creating, listing, updating, or deleting surveys requires a signed-in user with a verified email (`request.auth.token.email_verified == true`).
3. **Draft Privacy & No Public Scraping**: Only surveys with `status in ['published', 'closed']` may be fetched individually (`get`) via share link; `draft` surveys are strictly readable only by `ownerId == request.auth.uid`. `list` queries on `/surveys` strictly require `isSignedIn() && resource.data.ownerId == request.auth.uid`.
4. **Master Gate & Open Respondent Submission**: Writing a response to `/surveys/{surveyId}/responses/{responseId}` does not require respondent login, ONLY when the parent `/surveys/{surveyId}` exists AND has `status == 'published'`.
5. **Immutable Responses & PII Isolation**: Responses cannot be updated (`allow update: if false`), and reading/listing/deleting responses requires `get()` verification that the signed-in caller owns the parent `/surveys/{surveyId}`. No creator email or private account metadata is stored on `/surveys/{surveyId}`.
6. **Temporal & Volumetric Integrity**: `createdAt`, `updatedAt`, and `submittedAt` must equal `request.time`. All IDs match `^[a-zA-Z0-9_\-]+$` (`<= 64` chars), strings are bounded, and `questions` / `answers` are strictly capped at `<= 50` entries.

## 2. The "Dirty Dozen" Adversarial Payloads (Expected: PERMISSION_DENIED)
1. **Identity Spoofing on Survey Create**: Authenticated user A creates `/surveys/s1` with `ownerId: "user_B"`.
2. **Shadow Ghost Field on Survey Create**: Authenticated user creates `/surveys/s1` with extra field `isAdmin: true`.
3. **Client Timestamp Forgery on Survey Create**: User sets `createdAt` to a past timestamp instead of server `request.time`.
4. **Oversized ID Injection (ID Poisoning)**: Document ID `a`.repeat(200) or containing invalid characters (`/../admin`).
5. **Blanket Survey Listing Attack**: Unauthenticated or non-owner user queries `/surveys` without filtering to their own `ownerId`.
6. **Draft Leakage via Direct Get**: User B tries `get(/surveys/draft_1)` where `status == 'draft'` and `ownerId == user_A`.
7. **Non-Owner Survey Status Tampering**: User B tries to update `status: 'closed'` on User A's survey.
8. **Immutable Field Mutation**: Owner attempts to modify `ownerId` or `createdAt` during an update.
9. **Submission to Draft or Closed Survey**: Respondent submits `/surveys/closed_1/responses/r1` when parent survey status is `'closed'` or `'draft'`.
10. **Response Tampering (Update Attempt)**: Any user attempts `update` on `/surveys/s1/responses/r1`.
11. **Response Data Exfiltration by Non-Owner**: User B attempts `get` or `list` on `/surveys/s1/responses` owned by User A.
12. **Response Answer Poisoning / Ghost Key**: Respondent submits `/responses/r1` with `surveyId: "other_survey"` or extra key `verified: true` or oversized `respondentLabel` (> 80 chars).
