# PRD: Jarvis chat UX prototype

## Problem Statement

I want to prototype the chat interface for Jarvis — the conversational surface a user will eventually use to interact with the assistant. Before I build the real backend-connected feature, I need a frontend-only prototype that lets me play with the *feel* of the chat UX (transitions, streaming, status feedback, layout) and that I can later lift logic from when I implement the production version. The earlier idea (a suggestion-modal) is scrapped — the chat experience is the focus now.

## Solution

A single-page React app that presents two views over a persistent input bar:

- A **root view** (URL `/`): a blank white canvas with a single chat input bar pinned bottom-center. The user types here to start.
- A **chat view** (URL `/chat`): a header band at the top (back button, conversation title, "+" button), a scrollable Message list in the middle, and the same input bar — in exactly the same position as on root — at the bottom.

Sending a Message from the root view navigates to the chat view, where Jarvis replies through a streamed sequence of Phases (`thinking` → `looking up` → `responding` → `done`). Jarvis's replies are hardcoded and selected round-robin from a small pool. There is no backend, no real LLM, no persistence.

## User Stories

1. As a user landing on the app, I want a single input bar centered at the bottom of a blank screen, so that it's immediately obvious what to do first.
2. As a user landing on the app, I want the input bar to be autofocused, so that I can start typing without clicking anything.
3. As a user, I want a placeholder ("Ask Jarvis…") inside the input bar, so that I understand its purpose.
4. As a user typing my first Message, I want to write multiple lines using Shift+Enter, so that I can compose longer prompts.
5. As a user typing my first Message, I want pressing Enter alone to send the Message, so that quick sends feel natural.
6. As a user typing a long Message, I want the input area to auto-grow up to ~6 lines and then scroll internally, so that it doesn't dominate the screen.
7. As a user with an empty (or whitespace-only) input, I want the send button to be disabled, so that I cannot accidentally send a blank Message.
8. As a user sending my first Message from the root view, I want the page to transition into the chat view smoothly, so that the experience feels polished.
9. As a user during that transition, I want the input bar to remain in exactly the same position with no resize, so that my typing focus is never disrupted.
10. As a user in the chat view, I want my Messages to appear right-aligned in a squarish bordered container with a light fill, so that I can distinguish them from Jarvis's replies at a glance.
11. As a user in the chat view, I want Jarvis's Messages to appear left-aligned in a squarish bordered container with a white fill, so that the back-and-forth is visually clear.
12. As a user who just sent a Message, I want to see Jarvis's reply slot indicate "Thinking…" first, so that I know my Message was received and Jarvis is working.
13. As a user waiting for Jarvis, I want the indicator to advance to "Looking up…" after a moment, so that the wait feels active rather than dead.
14. As a user waiting for Jarvis, I want the Phase text crossfade between "Thinking…" and "Looking up…" rather than swap abruptly, so that the change feels intentional.
15. As a user, I want the Phase text to be italicized and faded, so that it reads as transient status rather than content.
16. As a user, I want the Phase indicator to occupy the same Message container that will hold the eventual reply, so that the reply doesn't jump position when text arrives.
17. As a user waiting for Jarvis's reply, I want the reply text to stream in chunk by chunk (a few words at a time), so that the experience mirrors a live AI response.
18. As a user, I want the streaming chunks to arrive at a snappy but readable cadence (~60ms between chunks of ~3 words), so that the reply doesn't feel either jittery or sluggish.
19. As a user, I want the send button to morph from an arrow icon to a filled square while Jarvis is producing a reply, so that I have a clear signal that sending is paused.
20. As a user, I want the send button to be non-interactive while Jarvis is in any non-`done` Phase, so that I cannot send a second Message until the first reply finishes.
21. As a user, I want to still be able to type into the textarea while Jarvis is replying, so that I can compose my next Message during the wait.
22. As a user, once Jarvis's reply reaches the `done` Phase, I want the textarea to refocus automatically, so that I can keep the conversation flowing without clicking.
23. As a user in the chat view, I want a conversation title centered at the top, derived from my first Message, so that I can recognize what this Conversation is about.
24. As a user whose first Message is long, I want the title to be visually truncated with an ellipsis, so that the header layout stays clean.
25. As a user in the chat view, I want a back button at the top-left of the header, so that I can leave the chat experience.
26. As a user clicking back, I want to return to the root view with the Conversation discarded and the input bar empty, so that I can clearly start fresh.
27. As a user in the chat view, I want a "+" button at the top-right of the header, so that I can start a new Conversation without leaving the chat experience.
28. As a user clicking "+", I want the Messages and title to clear while staying on `/chat`, so that the next Message I send begins a new Conversation in place.
29. As a user, I want both back and "+" to remain clickable while Jarvis is mid-Phase, so that I can abandon an unwanted reply if needed.
30. As a user using my browser's back button, I want the same behavior as the on-screen back button, so that browser navigation works as expected.
31. As a user scrolling through a growing Conversation, I want the Message list to scroll independently of the header and input bar, so that those stay accessible.
32. As a user near the bottom of the Message list, I want new Messages to auto-scroll into view, so that I see Jarvis's reply without scrolling.
33. As a user who has scrolled up to re-read an earlier Message, I want the view to *not* jump down when a new Message arrives, so that my reading position is preserved.
34. As a user, I want the entire UI to follow a squarish aesthetic — defined borders, no rounded corners on any element — so that the prototype has a coherent visual identity.
35. As a user, I want short subtle animations on Message entry (fade + slight slide up) and on the header band's appearance/disappearance, so that the interface feels alive without feeling slow.
36. As a user navigating directly to `/chat` (via refresh or URL paste) without an active Conversation, I want to be redirected to the root view, so that I never see a chat view with no Messages.
37. As a user demoing the prototype repeatedly, I want fresh round-robin reply selection per Conversation, so that every new Conversation starts with reply #1 rather than wherever the previous one left off.

## Implementation Decisions

### Routing & layout

- **Two routes via `react-router-dom` v7**: `/` (root view) and `/chat` (chat view).
- **Layout-based persistent input bar**: a shared layout component owns the input bar and is the parent of both routes. The route only renders what sits *above* the input bar (empty for `/`, header + Message list for `/chat`). The input bar's DOM node never unmounts on navigation — this is what guarantees "exactly the same position, no resize."
- **`/chat` with no Messages redirects to `/`**: the chat view exists only when a Conversation is alive. Refreshing on `/chat` lands the user on `/`.

### State

- **A single React Context (`ChatContext`) above the router** holds: `messages` (ordered list of user + Jarvis Messages), `title`, `roundRobinIndex`, the typed input text, and the in-flight Jarvis Message's current `phase`.
- **Back** clears state and navigates to `/`. **"+"** clears state and stays on `/chat`. Both also reset `roundRobinIndex` to 0.
- **No persistence**: nothing written to `localStorage`. Refresh discards everything.

### Conversation lifecycle

- At most one Conversation is alive at a time.
- A Conversation begins when the user sends the first Message from the root view (or after "+").
- A Conversation ends when the user clicks back (`/` view) or "+" (stays on `/chat`, state cleared).
- The Conversation's title is the full text of the first user Message; the header's CSS handles single-line ellipsis truncation. No JS slicing.

### Jarvis reply pipeline

- **Hardcoded canned replies**: 5 strings of varied length (some short, some 2–3 sentences) lifted into a constant. Selected via `roundRobinIndex % 5`.
- **Phase progression**: each Jarvis Message advances `thinking` → `looking up` → `responding` → `done`. The first two Phases tick at ~800ms intervals. `responding` begins with empty text that grows as chunks land. `done` triggers when the final chunk has been appended.
- **Streaming**: the chosen reply string is split on whitespace; chunks of ~3 words are appended to the Jarvis Message's `text` field every ~60ms.
- **Input gating during Phase**: while the last Jarvis Message's phase is not `done`, the send button is disabled and shows a filled square instead of the arrow. Typing remains enabled.
- **Cleanup on abandon**: clicking back or "+" while a Phase is in flight must cancel pending `setTimeout`s so they don't fire against cleared state.
- **Phase text shimmer**: while in any non-`done` Phase, the phase label ("Thinking…", "Looking up…") renders a continuous left-to-right "shine" sweep — a black gradient peak slides across the gray base text on a ~1s loop. Pure CSS via `background-clip: text` + a `@keyframes` animation; no per-character JS. The sweep loops until the Phase ends.

### Phase shape (from prototype design)

A flat enum was chosen over a content-block model. The user-facing shape is a simple field on the Jarvis Message:

```ts
type Phase = "thinking" | "looking up" | "responding" | "done"

type JarvisMessage = {
  author: "jarvis"
  phase: Phase
  text: string  // empty until "responding"; grows in chunks
}
```

A future production version will likely swap this for a stream-of-content-blocks model that mirrors Claude's SSE events, but that's deferred — see "Out of Scope."

### Input bar

- Auto-growing textarea, capped at ~6 lines (then internal scroll).
- Enter sends; Shift+Enter inserts a newline.
- Send button: square hit area, arrow icon when enabled, filled square when disabled-due-to-Phase, greyed-out arrow when disabled-due-to-empty.
- Trim whitespace before checking emptiness; never push an empty Message.
- Placeholder: "Ask Jarvis…".
- Autofocus on root view mount and after each transition to `done`.
- **Placeholder controls below the textarea (left side):** an attach button (`+` icon) and a search-mode toggle (globe icon). Both are UI-only stubs in this POC — the attach button is a no-op (image/file uploads are out of scope), and the search-mode button is a local visual toggle that flips to a filled-black state when active but has no effect on Jarvis's replies. They live in the persistent input bar and therefore appear on both `/` and `/chat`. Wiring real behavior to either button is deferred to the production feature.

### Header (chat view only)

- Fixed height (~56px), thin bottom border. Back button absolutely positioned top-left in a square hit area; "+" top-right same. Title centered, single-line, CSS-truncated.

### Animations (via `motion/react`)

- Header band: slides down + fades in on `/chat` entry; reverses on back. `AnimatePresence` handles the exit.
- Each Message container: fade-in + slide-up ~8px on mount.
- Phase text: crossfade between values via React `key` + opacity (~150ms).
- Send button arrow ↔ square: crossfade (~150ms).
- No animation for streaming text; chunks simply appear as state grows.
- Total animation durations kept brisk (200–250ms for structural, 150ms for crossfades).

### Aesthetic

- Squarish throughout. No `rounded-*` Tailwind classes on any UI element.
- Defined borders (`border border-gray-300` or similar) instead of shadows or rounded fills.
- User Messages: right-aligned, light-gray fill, bordered, square.
- Jarvis Messages: left-aligned, white fill, bordered, square.
- No avatars, no sender labels, no timestamps.

## Testing Decisions

**No automated tests in this prototype.** Verification is manual via `npm run dev`.

Rationale: the codebase is a throwaway UX prototype whose purpose is to *feel* the chat interaction so design decisions can be lifted into the real feature later. Investing in test infrastructure here would be over-scope; if the prototype breaks, the dev server surfaces it immediately.

**Manual verification checklist** (the human-driven equivalent of the missing test seam):

- Root view loads with an autofocused input bar and "Ask Jarvis…" placeholder, no header, no Messages.
- Typing and pressing Enter navigates to `/chat`, displays the typed Message right-aligned, and begins Phase progression in a left-aligned Jarvis Message slot.
- Phase text reads "Thinking…" first, then "Looking up…" after ~800ms (crossfade visible).
- Reply text streams in chunks of a few words; cadence feels responsive.
- Send button shows a filled square during any non-`done` Phase; reverts to an arrow at `done`.
- Textarea remains typeable during Phase; send disabled.
- Header title shows the first Message, truncated with ellipsis if long.
- Back navigates to `/`, clears state, re-autofocuses input.
- "+" stays on `/chat`, clears Messages and title, leaves header buttons in place, re-autofocuses input.
- Browser back behaves identically to the on-screen back button.
- Direct navigation to `/chat` (refresh or paste) redirects to `/`.
- Scrolling up in a long Conversation does not yank the view down when a new Message arrives.
- Round-robin: starting fresh Conversations repeatedly reveals reply #1 first each time.
- Every UI element has square corners.

If a future task adds automated tests, the recommended seam is a single high-level React Testing Library test that renders `<App />` (including the router and `ChatContext`), uses `vi.useFakeTimers` to advance the Phase ticks and chunk cadence deterministically, and asserts the rendered DOM. Lower seams (unit tests on the Phase state machine, chunker, round-robin selector) should be avoided — they couple tests to implementation details.

## Out of Scope

- Any backend, API call, or real LLM integration. Replies are hardcoded.
- Cancellation of an in-flight Jarvis reply. The filled-square button is purely a visual indicator, not interactive.
- Keyword matching, intent detection, or any "smartness" in reply selection beyond round-robin.
- Persistence to `localStorage` or anywhere else. Refresh discards state.
- Conversation history sidebar, multiple concurrent Conversations, or any concept of Conversation identity beyond the in-flight one.
- Timestamps, avatars, sender name labels, read receipts, reactions.
- Message editing, deletion, resending, copying.
- File or image attachments.
- Max input length enforcement.
- Mobile-specific layout adjustments (desktop demo focus).
- Dark mode or theme switching.
- Virtualized scrolling for very long Conversations.
- Accessibility audit beyond what semantic HTML and focus management give us for free.
- Migrating the flat `Phase` enum to a content-block-and-SSE-event shape. The prototype intentionally stays flat; the migration belongs to the production feature.

## Further Notes

- The earlier "suggestion-modal" idea is fully scrapped. There is no overlap or migration concern; `App.tsx` is currently just a `<h1>Jarvis Bar POC</h1>` placeholder that will be replaced wholesale.
- The flat `Phase` enum is a deliberate prototype simplification. Claude's actual streaming API uses content blocks (`thinking`, `tool_use`, `text`) delivered via SSE events; the user-visible "Thinking…" / "Looking up…" labels are derived from the currently-open block in a real client. This prototype skips that abstraction.
- The squarish design directive is a project-wide aesthetic, not a per-component choice. Any UI work in this repo should default to no `rounded-*`.
- `CONTEXT.md` at the repo root defines `Conversation`, `Message`, `Phase`, and `Jarvis`. Use those terms in code (component names, state field names, comments) for consistency.
- No new ADRs are warranted. The architectural choices here (router vs single-component, layout-owned input bar, flat Phase enum vs content blocks) were trade-offs made explicitly for prototype-scope reasons; if any of them survive into the production feature, that's the moment to record them as ADRs in the real codebase — not here.
