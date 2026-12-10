# Production content publication — 29/11/2026

## Decision and method

The Product Owner explicitly authorized the `system_admin` role to approve and publish the lesson set, including the immediate production upload. The source set was supplied from `content/vi`; its lesson files remain `draft` with `metadata.reviewer: null`, so the release record does not claim specialist review.

Production project: `loonoehoxhosiectjtdl`.

The one-time database control-plane routine `learning_private.import_and_publish_content(jsonb, uuid)` verified actor profile `e9d5ef11-fe71-49ca-87c7-a4b04eb622e0` had role `system_admin`, required exactly nine unreviewed draft source lessons, imported their normalized content, published each version, and wrote an audit event with `approvalChannel=product_owner_instruction`. The migration also prevents the normal lesson workflow trigger from writing null-actor events when trusted control-plane SQL changes status. App RLS, ownership checks, and authenticated publication APIs remain in place.

The routine has no execute privilege for `anon`, `authenticated`, or `service_role`; it is not an app endpoint. The database owner ran it once and then repeated the same bundle to verify idempotency.

## Production verification

| Check                                                                          |                                     Result |
| ------------------------------------------------------------------------------ | -----------------------------------------: |
| Lesson versions for the current `TV-RC-*` source set                           |                      9 published / 9 total |
| Questions attached to those published versions                                 |                                         27 |
| Questions with non-empty `parent_guide`                                        |                                         27 |
| `lesson_published` audit events                                                |                                          9 |
| Events attributed to the verified system admin and `product_owner_instruction` |                                          9 |
| Versions created by the repeated import                                        | 0; all returned `wasAlreadyPublished=true` |
| Routine execution available to anon/authenticated/service_role                 |                               No / No / No |

Production RPC `learning.get_child_published_lessons(uuid,text)` was added for the child lesson list. It filters at the database query to `status='published'` and calls `learning.can_access_child` before returning data. The published lesson detail, session, attempt and completion RPCs retain their ownership/device link checks.

## Code and validation status

- Migrations (remote history): `20261129041656 control_plane_publish_audit`, `20261129042021 published_lesson_list`, `20261129042324 published_parent_guide_api`, and `20261129042924 persist_lesson_recommendations`; source migrations are under `database/migrations/`.
- Backend list flow: `GET /v1/children/:childId/lessons` → service → repository → `get_child_published_lessons` RPC.
- Frontend list: `/child-device/lesson-list`; admin publishing: `/admin/publish-content` using the signed-in Supabase bearer session.
- Figma mapping: [08-design-handoff.md](../08-design-handoff.md).
- The lesson detail RPC now returns the current question's `parentGuide`; it continues to omit `answer_rule`. Parent guide remains independent from `wrong_hint` and `correct_feedback`.
- Recommendation RPC is not `STABLE`; it idempotently stores a `learning.recommendations` row with a valid `reason_code` after child ownership/device-link validation. An unauthenticated probe for an unlinked child returns `child_access_denied` before reading or writing child data.
- Automated checks: `npm run typecheck`, `npm run lint`, `npm run format:check`, `npm run test` (2 pass), `npm run content:validate`, and `npm run content:import:dry-run` pass. Expo web export from `apps/frontend` passed with 4,014 modules. The one initial export from repository root failed because it selected Expo's non-router `AppEntry`; it was rerun successfully from the frontend workspace.
- Accessibility source checks: headings expose header roles; retry and action controls are buttons; the parent guide toggle has a state-specific accessible label and expanded state; loading and error states announce politely; design system controls meet the 44px touch target. Colors use existing semantic tokens; a browser/assistive-technology contrast and keyboard audit remains unrun.
- Post-change Supabase security advisor has one pre-existing warning: leaked-password protection is disabled; performance advisor retains unused-index information and multiple-permissive-policy warnings (the latter come from intentionally additive parent/admin policies). Health advisor returned no notices. No new security lints were reported.
- Runtime authenticated child/parent/admin E2E was not run: this workspace has no configured API deployment URL or authenticated app session. The production database release and SQL access checks above were directly queried.

## Data flow

`content/vi` JSON → owner-only import routine → `learning` subject/skills/path/lesson/version/activity/question/choice/parent guidance → published child RPC (requires parent ownership or linked-device access). The admin identity is stored as publication approver and audit actor. Child clients receive published lesson prompts/choices only; `answer_rule` stays in the server database, while the parent guide remains question-scoped.
