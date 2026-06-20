# Jarvis Bar POC

A frontend prototype of a chat interface where a user converses with an assistant persona called Jarvis. The POC explores the chat UX only — replies are hardcoded and there is no backend.

## Language

**Conversation**:
A single back-and-forth exchange between the user and Jarvis. At most one Conversation exists at a time; it is discarded when the user navigates back or starts a new one.
_Avoid_: Session, Thread, Chat (as a noun for the data)

**Message**:
A single entry inside a Conversation, authored either by the user or by Jarvis.
_Avoid_: Entry, Turn, Item

**Phase**:
The current state of a Jarvis Message as it is being produced. Advances through `thinking` → `looking up` → `responding` → `done`. While in `responding`, the Message's text grows chunk by chunk; `done` indicates the final chunk has landed. User Messages do not have a Phase.
_Avoid_: Status, Stage, Step, State

**Jarvis**:
The assistant persona that replies to the user. In this POC, Jarvis's replies and Phase progression are hardcoded; there is no underlying model or service.
_Avoid_: Assistant, Bot, Agent (as the name)
