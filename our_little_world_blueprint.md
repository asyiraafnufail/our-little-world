# Our Little World — Product & Technical Blueprint

> Planning document for an AI coding agent  
> Status: Planning / pre-implementation  
> Product version: 1.0  
> Last updated: 2026-12-15

## 1. Product summary

**Our Little World** is a private, cross-platform couple-memory app for two people: one using iOS and one using Android. It acts as a shared digital scrapbook where both users can preserve photos, attach places and dates, organize memories into albums, explore memories on a map, browse a chronological timeline, and remember anniversaries.

### Product vision

> Every picture has a place. Every place has a memory. Every memory tells our story.

### Product principles

1. **Private by default:** only the two paired members can access their shared space and its content.
2. **Memory-first:** photos, dates, places, and context are more important than social features.
3. **Lightweight:** load only what is needed; optimize images and lists.
4. **Cross-platform:** one maintainable codebase for iOS and Android.
5. **Free-first:** prefer open-source tools and free tiers; clearly identify any quota, operational, or distribution costs.
6. **Reliable preservation:** provide a path to export or back up memories; do not imply that a free cloud tier is an unlimited archive.

## 2. Target users and scope

- Two people in one private couple space.
- User A uses an iPhone.
- User B uses an Android phone.
- Both users have individual accounts.
- Both users can add and manage shared memories.
- Changes should sync between the two devices.

### Out of scope for MVP

- Public profiles or public sharing.
- Social feed, followers, likes, comments, or chat.
- AI-generated captions or automatic face recognition.
- Video memories.
- Multiple couple spaces per account (unless architecture can support it cheaply without complicating MVP).
- Paid subscriptions or monetization.

## 3. MVP feature requirements

### P0 — Required for first usable release

#### 3.1 Authentication and private couple space
- Sign up and sign in with individual accounts.
- Create a couple space.
- Invite the second user using a secure, single-use invitation code or token with an expiry.
- Accept invitation and join the existing couple space.
- Enforce a maximum of two active members per couple space.
- Provide sign-out and basic account settings.
- Never rely on obscurity of IDs or storage URLs for authorization.

**Proposed default, pending confirmation:** email + password, plus invitation code. Keep the auth layer modular so Google/Apple sign-in can be added later.

#### 3.2 Memory and photo management
- Create, view, edit, and delete a memory.
- A memory can contain multiple photos.
- Each photo can have its own caption, taken-at date, and location.
- A memory can have a title, description, memory date, and optional album associations.
- Display photos in a scrapbook-inspired gallery.
- Show upload progress, retry failed uploads, and communicate failures clearly.
- Deleting a photo or memory must also handle its storage object safely.

#### 3.3 Location tagging
- Offer device GPS location when permission is granted.
- Allow manual location entry when GPS is unavailable or permission is denied.
- Store latitude and longitude when known, plus a human-readable location name.
- Allow the user to edit the location before saving.
- Do not require location permission to use the rest of the app.
- Explain why location permission is requested.

**Selected preference:** use GPS when available, with manual entry as an alternative.

#### 3.4 Memory map
- Display memory locations on an interactive map.
- Selecting a marker opens a compact preview and links to the memory detail.
- Use marker clustering when many locations are close together.
- Load location data for the visible map area where practical.
- Do not download full-resolution photos for map markers; use thumbnails.

#### 3.5 Timeline
- Display memories chronologically.
- Group by year and month.
- Show date, title, location summary, and representative thumbnail.
- Support date/year filtering if it can be implemented without delaying core functionality.

#### 3.6 Albums
- Create, rename, and delete albums.
- Add a memory to one or more albums.
- Set an optional cover photo.
- Suggested examples are optional starter ideas only: Our Firsts, Weekend Getaways, Birthday Memories, Food Adventures, Random Little Moments.

#### 3.7 Anniversary and special dates
- Store relationship start date.
- Store other special dates with title and date.
- Support yearly recurring dates.
- Show days together and countdown to the next anniversary.
- Do not hardcode example dates or sample countdown values as real user data.
- Push notifications are not required for MVP.

### P1 — After MVP
- Favorites.
- “On This Day” memory resurfacing.
- Search by caption, location, and date.
- Custom album cover selection improvements.
- Dark mode.
- Export memories to ZIP or PDF.
- Anniversary push notifications.
- Better offline access and background synchronization.

### P2 — Later possibilities
- Shared journal entries.
- Home-screen anniversary widget.
- Year in Review.
- Video memories.
- Optional automatic memory suggestions.

## 4. Screen map and navigation

Use a five-item bottom navigation, with a prominent central Add action.

1. **Home**
   - Greeting and couple-space identity.
   - Anniversary countdown / days-together widget.
   - Featured memory.
   - Recent memories.
   - Recently visited places.
   - Add Memory action.

2. **Map**
   - Interactive map with memory markers.
   - Marker clustering.
   - Marker preview with thumbnail, date, and place.
   - Filters by year/date where feasible.
   - Optional list of places below or as a toggle.

3. **Add Memory** (central action)
   - Select one or multiple photos.
   - Preview selected photos.
   - Enter memory title and optional description.
   - Set memory date.
   - For each photo: caption, taken-at date, GPS location or manual location.
   - Associate with one or more albums.
   - Save and show upload progress.
   - Allow retry if upload fails.

4. **Timeline**
   - Chronological memory feed grouped by month/year.
   - Memory cards with representative photo, date, title, and place.
   - Tap to open memory detail.

5. **Albums**
   - Album grid with cover, title, and memory count.
   - Album detail showing associated memories.
   - Create/edit album flow.

Additional screens:
- Welcome / onboarding.
- Sign up / sign in.
- Create couple space.
- Invite partner / accept invitation.
- Memory detail.
- Photo viewer.
- Edit memory.
- Anniversary / special dates management.
- Profile and settings.
- Permission explanation states.
- Empty, loading, offline, upload-in-progress, and error states.

## 5. UX and visual direction

### Selected visual style: scrapbook

Use a warm, personal digital scrapbook aesthetic, but keep controls readable and layouts uncluttered.

Suggested visual language:
- Warm cream / paper backgrounds.
- Muted earthy accents and restrained romantic details.
- Polaroid-like photo framing used selectively.
- Subtle paper textures, tape, stamps, and handwritten-style accents as decoration only.
- Clear typography and strong contrast for accessibility.
- Consistent spacing and reusable components.
- Avoid excessive decoration that slows rendering or harms readability.

The app should feel intimate and tactile, not childish or visually noisy.

### UX requirements
- Adding a memory should be a short, understandable flow.
- GPS is optional; manual location entry must remain easy.
- Users should be able to save a memory without filling every optional field.
- Clearly distinguish upload pending, uploaded, and failed states.
- Destructive actions require confirmation.
- Provide useful empty states that explain what to do next.
- Respect safe areas, platform conventions, and accessibility settings on both platforms.

## 6. Proposed technology stack

| Layer | Proposed technology | Notes |
|---|---|---|
| Mobile app | React Native + Expo | Shared iOS/Android codebase |
| Language | TypeScript | Strict typing preferred |
| Navigation | Expo Router | File-based routing |
| Backend | Supabase | Auth, PostgreSQL, Storage |
| Database | PostgreSQL | Relational data model |
| Authorization | Supabase RLS | Enforce couple membership |
| File storage | Supabase Storage | Private bucket |
| Map rendering | MapLibre React Native | Requires native development build; validate Expo compatibility early |
| Map data / tiles | OpenStreetMap-compatible provider | Tile provider terms and quotas must be checked; OSM data does not mean unlimited free tile hosting |
| Image selection | Expo Image Picker | Select photos from device |
| Image processing | Expo Image Manipulator or a maintained equivalent | Resize/compress before upload |
| Image display | Expo Image | Caching and efficient image rendering |
| Location | Expo Location | Permission-based GPS |
| Server state | TanStack Query | Fetching, caching, invalidation |
| Local state | Zustand or React state | Keep state management simple |
| Local metadata cache | Expo SQLite (optional for MVP) | Add only where it provides clear value |
| Forms | React Hook Form + Zod | Validation |
| Date utilities | date-fns | Date grouping and calculations |
| Version control | GitHub private repository | Source control |
| Testing | Jest + React Native Testing Library | Unit/component tests; add device testing |

**Important implementation note:** validate native package compatibility with the selected Expo SDK before committing to dependencies. MapLibre generally needs a development build and should be prototyped early. Do not assume it works inside Expo Go.

### Free-first caveats
- Expo, React Native, TypeScript, MapLibre, and many supporting libraries are open source or have free usage.
- Supabase Free has quotas and operational limits that can change. Verify current pricing and limits before release.
- Free map tile services may impose usage policies, attribution requirements, rate limits, or prohibit certain production usage. Select a compliant provider; do not scrape public tile servers.
- Official App Store / Play Store distribution can incur developer account fees. Internal testing and direct development workflows may avoid store publication initially, but platform restrictions still apply.
- A free tier is not a guarantee of permanent free operation or unlimited storage.

## 7. Data model proposal

Use UUID primary keys, timestamps, foreign keys, indexes, and explicit ownership relationships. Keep the couple space as the authorization boundary.

### couples
- `id` UUID primary key
- `name` text nullable
- `created_at` timestamptz
- `created_by` UUID references auth user

### profiles
- `id` UUID primary key references `auth.users`
- `couple_id` UUID nullable references couples
- `display_name` text
- `avatar_path` text nullable
- `created_at` timestamptz
- `updated_at` timestamptz

### couple_invitations
- `id` UUID primary key
- `couple_id` UUID references couples
- `token_hash` text (store a hash, not a raw reusable secret)
- `created_by` UUID references profiles
- `expires_at` timestamptz
- `used_at` timestamptz nullable
- `used_by` UUID nullable references profiles
- `created_at` timestamptz

### memories
- `id` UUID primary key
- `couple_id` UUID references couples
- `title` text
- `description` text nullable
- `memory_date` date or timestamptz (choose and document timezone semantics)
- `created_by` UUID references profiles
- `created_at` timestamptz
- `updated_at` timestamptz
- `deleted_at` timestamptz nullable if soft-delete is chosen

### photos
- `id` UUID primary key
- `memory_id` UUID references memories
- `couple_id` UUID references couples (denormalized for secure storage policies and query efficiency; enforce consistency)
- `storage_path` text
- `thumbnail_path` text nullable
- `mime_type` text
- `width` integer nullable
- `height` integer nullable
- `file_size_bytes` bigint nullable
- `caption` text nullable
- `location_name` text nullable
- `latitude` double precision nullable
- `longitude` double precision nullable
- `taken_at` timestamptz nullable
- `created_at` timestamptz

### albums
- `id` UUID primary key
- `couple_id` UUID references couples
- `title` text
- `description` text nullable
- `cover_photo_id` UUID nullable references photos
- `created_by` UUID references profiles
- `created_at` timestamptz
- `updated_at` timestamptz

### album_memories
- `album_id` UUID references albums
- `memory_id` UUID references memories
- `created_at` timestamptz
- Composite primary key (`album_id`, `memory_id`)

### special_dates
- `id` UUID primary key
- `couple_id` UUID references couples
- `title` text
- `event_date` date
- `repeat_yearly` boolean default false
- `created_by` UUID references profiles
- `created_at` timestamptz
- `updated_at` timestamptz

### Data model rules
- One couple has at most two active profiles.
- A couple owns many memories, albums, and special dates.
- A memory owns many photos.
- An album can contain many memories; a memory can belong to multiple albums.
- Each photo can have a distinct location and taken-at date.
- Index `couple_id`, `memory_date`, `memory_id`, and location coordinates as appropriate.
- Consider a PostGIS geography point if spatial queries become important; do not add complexity before needed.
- Define timezone handling explicitly. Preserve original `taken_at` when available and distinguish it from user-selected `memory_date`.

## 8. Privacy and security requirements

Security is a core feature, not a later enhancement.

1. Enable RLS on every user-facing table.
2. A user may read or mutate couple data only if their authenticated profile is a member of that `couple_id`.
3. Enforce the two-member maximum in a transaction or secure database function; do not rely only on client-side checks.
4. Invitation tokens must be random, single-use, expiring, and stored hashed.
5. Keep the Storage bucket private.
6. Storage policies must verify couple membership and ensure the object path is associated with the authorized couple.
7. Use signed URLs for private photo access; do not expose permanent public URLs.
8. Never ship the Supabase service-role key in the app.
9. Validate all user input on the client and enforce important invariants on the server/database.
10. Avoid logging private captions, location history, invitation secrets, or signed URLs.
11. Handle account deletion and memory deletion with a documented data-retention policy.
12. Test that a third account cannot access either user's photos, metadata, albums, or special dates.

## 9. Performance and lightweight-app strategy

Performance is a product requirement.

### Images
- Keep original photos on the device when the user chooses; cloud storage should use an optimized copy by default.
- Proposed cloud image target: longest edge around 1920 px, JPEG quality around 80–85%, adjusted based on visual tests.
- Generate a smaller thumbnail for gallery and map previews.
- Store image dimensions, MIME type, and file size.
- Do not load full-resolution images in gallery grids.
- Use Expo Image or a maintained equivalent for image rendering and caching.
- Avoid processing large batches on the UI thread.

**Pending product decision:** original photo retention and exact compression policy need confirmation. Recommended default: keep the original in the user's camera roll/device; upload an optimized cloud copy and thumbnail.

### Lists and gallery
- Paginate memories and photos.
- Start with a small page (for example, 20 items) and fetch more on demand.
- Use virtualized lists; evaluate FlashList or the current recommended performant list for the chosen React Native version.
- Avoid rendering all memories at once.
- Use stable keys and memoize expensive components only where profiling supports it.

### Map
- Cluster nearby markers.
- Fetch only relevant location metadata for the visible region when practical.
- Never fetch full image files for every marker.
- Debounce map-region queries.
- Keep map provider attribution visible as required.

### Network and cache
- Cache metadata and thumbnails with bounded cache policies.
- Avoid duplicate requests.
- Use TanStack Query invalidation after mutations.
- Retry transient upload/network errors with limits and user-visible status.
- Do not promise background uploads will continue indefinitely; mobile operating systems control background execution.
- Offline support should be incremental: cached reads first, then a durable upload queue only if needed.

### Performance targets to validate
These are engineering goals, not guarantees:
- Initial Home content should appear quickly on mid-range devices under normal network conditions.
- Gallery scrolling should remain smooth with hundreds or thousands of records through pagination and virtualization.
- Uploading should not freeze navigation or interaction.
- Map performance should remain acceptable with clustered locations.
- Measure actual release builds on a representative iPhone and Android device.
- Track app binary size, startup time, memory use, image cache size, and network usage.

Do not promise a specific final app size before producing and measuring release builds. A rough early target may be 30–60 MB, but native dependencies and build configuration can change it substantially.

## 10. User flows

### First-time setup
1. User opens app.
2. User creates an account or signs in.
3. User creates a couple space.
4. App creates an invitation.
5. Partner signs in and accepts invitation.
6. Both users see the shared Home screen.

### Add a memory
1. Tap central Add button.
2. Select one or more photos.
3. Preview selections.
4. Enter title and optional description.
5. Set memory date.
6. For each photo, choose GPS location or enter a place manually.
7. Optionally add memory to album(s).
8. Save memory.
9. Show upload progress and per-photo success/failure.
10. On completion, memory appears in Home, Timeline, relevant Album, and Map when coordinates exist.

### Explore a memory
1. Open Timeline, Gallery, Album, or Map.
2. Select a memory or marker.
3. Open Memory Detail.
4. View photos, captions, dates, and places.
5. Edit or delete if authorized as a couple member.

### Add an anniversary
1. Open Anniversary / Special Dates.
2. Add title and date.
3. Choose whether it repeats yearly.
4. Home widget displays the next relevant date and countdown.

## 11. Roadmap

Estimate: approximately 4–6 weeks of part-time solo development, assuming familiarity with the stack. This is a planning estimate, not a deadline guarantee.

### Sprint 0 — Technical spike (recommended before feature work)
- Create Expo project and verify iOS/Android development builds.
- Verify Supabase auth and private storage.
- Prototype image picker and compression.
- Prototype MapLibre native integration and a compliant tile provider.
- Confirm package compatibility and development workflow.

**Exit criteria:** the riskiest native integrations are proven on both target platforms.

### Sprint 1 — Foundation
- Repository, linting, formatting, TypeScript strictness.
- Expo Router and design tokens.
- Supabase project and environment configuration.
- Auth screens and profile creation.
- Couple creation and secure invitation flow.
- Initial RLS policies.

**Exit criteria:** two test accounts can join one private couple space.

### Sprint 2 — Memory core
- Database migrations.
- Private storage bucket and policies.
- Photo picker and upload flow.
- Compression and thumbnail generation.
- Memory CRUD and photo metadata.
- Upload progress and retry.

**Exit criteria:** one user uploads a memory and the partner can securely view it.

### Sprint 3 — Locations and albums
- GPS permission and location capture.
- Manual location input.
- Per-photo location and taken-at date.
- Album CRUD and memory associations.
- Memory detail and photo viewer.

**Exit criteria:** photos can be organized and have independent location metadata.

### Sprint 4 — Timeline and map
- Timeline grouping and pagination.
- Map integration and attribution.
- Markers and clustering.
- Marker-to-memory navigation.
- Date/year filters where practical.

**Exit criteria:** users can find memories by time and place.

### Sprint 5 — Anniversary and polish
- Relationship start date.
- Special dates CRUD.
- Countdown calculations.
- Scrapbook visual refinement.
- Loading, empty, error, and offline states.
- Cache tuning and accessibility review.

**Exit criteria:** all P0 features are integrated.

### Sprint 6 — QA and private release
- Test on a real iPhone and Android device.
- Test poor network, interrupted uploads, denied permissions, and expired invitations.
- Test RLS and Storage isolation using a third account.
- Test deletion behavior.
- Measure startup, scrolling, memory, and binary size.
- Fix release-blocking issues.
- Distribute privately for the two users.

**Exit criteria:** all acceptance criteria below pass.

## 12. Acceptance criteria for MVP

- [ ] Two separate accounts can securely join one couple space.
- [ ] A third account cannot access the couple's data or files.
- [ ] Either member can create, edit, and delete memories.
- [ ] A memory supports multiple photos.
- [ ] Each photo can have its own caption, date, and location.
- [ ] GPS location works when permission is granted.
- [ ] Manual location works without GPS permission.
- [ ] Private photos display on both iOS and Android.
- [ ] Upload progress and retry are clear and reliable.
- [ ] Gallery uses thumbnails and pagination.
- [ ] Timeline is correctly ordered and grouped.
- [ ] Map markers open the corresponding memory.
- [ ] Map clustering works for nearby markers.
- [ ] Albums can be created and memories assigned.
- [ ] Anniversary and special-date countdowns are correct.
- [ ] Deleting a photo/memory handles its stored files.
- [ ] App remains usable when location permission is denied.
- [ ] App handles offline/poor-network states gracefully.
- [ ] No service-role key or private secret is bundled in the client.
- [ ] Current free-tier limits and map-provider terms are documented.

## 13. Risks and mitigations

| Risk | Mitigation |
|---|---|
| Supabase free storage fills up | Compress images, show storage usage, support export/backup, document upgrade path |
| Free project pauses or limits change | Monitor current plan terms; maintain export strategy |
| Map tile service limits usage | Choose a provider with explicit permitted usage and attribution |
| MapLibre native setup delays MVP | Run Sprint 0 spike before building other features |
| Upload interrupted | Persist upload state where feasible; retry safely; avoid duplicate records |
| Accidental data exposure | RLS, private bucket, signed URLs, third-account security tests |
| Large photo library slows UI | Thumbnails, pagination, virtualization, bounded caching |
| Confusing date/time behavior | Define timezone rules and test dates across device locales |
| Device loses local originals | Explain that cloud optimized copy is separate; recommend independent camera-roll/cloud backup |

## 14. AI coding agent instructions

The coding agent should follow these rules:

1. **Do not build the entire app in one pass.** Work in small, reviewable milestones.
2. Start by inspecting the repository and reporting its current state before changing files.
3. Before implementation, produce:
   - architecture overview,
   - proposed folder structure,
   - dependency list with compatibility notes,
   - database migration plan,
   - RLS and Storage policy plan,
   - risks and questions.
4. Do not invent secrets, API keys, project IDs, credentials, or user data.
5. Use `.env.example` with placeholder names and keep real `.env` files out of version control.
6. Never expose Supabase service-role credentials in client code.
7. Create database changes as versioned migrations.
8. Add RLS policies alongside the tables they protect; do not postpone security.
9. Add tests for authorization and data ownership, not only UI behavior.
10. Use reusable components and typed data models.
11. Keep UI responsive and accessible on both platforms.
12. Avoid unnecessary dependencies and justify each native dependency.
13. Verify all Expo package versions against the selected Expo SDK.
14. Prototype MapLibre and image processing early.
15. Do not claim a feature works until it has been tested on the relevant platform.
16. After each milestone, report files changed, commands run, test results, known issues, and next steps.
17. Do not silently change product requirements. Raise trade-offs and ask before making major architectural decisions.
18. Prefer maintainable, straightforward code over premature abstraction.

### Suggested implementation milestones for the agent

- **Milestone A:** repository inspection, architecture proposal, dependency compatibility check, and Expo app shell.
- **Milestone B:** Supabase setup, auth, profiles, couple pairing, migrations, RLS, and security tests.
- **Milestone C:** private photo upload, image optimization, thumbnails, memory CRUD, and upload states.
- **Milestone D:** albums, GPS/manual location, memory detail, and photo viewer.
- **Milestone E:** timeline, map, clustering, and anniversary.
- **Milestone F:** cross-platform QA, performance profiling, security review, and private release.

## 15. Decisions still requiring confirmation

These are recommended defaults, not finalized user decisions:

| Decision | Recommended default | Status |
|---|---|---|
| Authentication | Email + password + invitation code | Pending |
| Cloud photo quality | Optimized cloud image + thumbnail; original stays in device/camera roll | Pending |
| Sync | Realtime for metadata where useful; controlled uploads for photos | Pending |
| Offline behavior | Cached reads first; robust offline upload queue after MVP if needed | Pending |
| Map provider | MapLibre with a compliant tile provider | Needs technical validation |
| Distribution | Private testing first; store publication later if desired | Pending |
| Couple-space naming | “Our Little World” | Selected |
| Visual style | Scrapbook | Selected |
| Privacy | Private to two paired users | Selected |
| Location | GPS when available, manual fallback | Selected |
| Core features | Gallery, Map, Timeline, Anniversary | Selected |

## 16. First task to give the coding agent

Do not begin full feature implementation yet. First ask the agent to:

1. Review this blueprint.
2. Inspect the existing repository (or propose a clean project if none exists).
3. Identify current Expo SDK and compatible versions for MapLibre, image processing, and Supabase.
4. Produce a proposed folder structure and architecture.
5. Identify any free-tier, map-tile, or native-build constraints.
6. Propose the first technical spike and acceptance tests.
7. Wait for approval before making major implementation changes.

---

**End of blueprint.**
