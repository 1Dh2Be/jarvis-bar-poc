import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useRef,
	useState,
} from "react";
import { cannedReplies } from "./replies";
import type { Message, Phase } from "./types";

type ChatContextValue = {
	messages: Message[];
	title: string;
	input: string;
	setInput: (value: string) => void;
	sendMessage: () => void;
	clearConversation: () => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

const PHASE_TICK_MS = 800;
const STREAM_TICK_MS = 60;
const WORDS_PER_CHUNK = 3;

let nextId = 0;
const makeId = () => {
	nextId += 1;
	return String(nextId);
};

const setJarvisPhase = (prev: Message[], id: string, phase: Phase): Message[] =>
	prev.map((m) => (m.id === id && m.author === "jarvis" ? { ...m, phase } : m));

const appendJarvisText = (
	prev: Message[],
	id: string,
	chunk: string,
): Message[] =>
	prev.map((m) =>
		m.id === id && m.author === "jarvis"
			? { ...m, text: m.text === "" ? chunk : `${m.text} ${chunk}` }
			: m,
	);

export function ChatProvider({ children }: { children: ReactNode }) {
	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [roundRobinIndex, setRoundRobinIndex] = useState(0);
	const pendingTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

	const cancelPendingTimers = useCallback(() => {
		for (const t of pendingTimers.current) clearTimeout(t);
		pendingTimers.current = [];
	}, []);

	const sendMessage = useCallback(() => {
		const trimmed = input.trim();
		if (trimmed === "") return;

		const userMessage: Message = {
			id: makeId(),
			author: "user",
			text: trimmed,
		};
		const fullReply = cannedReplies[roundRobinIndex % cannedReplies.length];
		const jarvisMessage: Message = {
			id: makeId(),
			author: "jarvis",
			text: "",
			phase: "thinking",
		};

		setMessages((prev) => [...prev, userMessage, jarvisMessage]);
		setRoundRobinIndex((prev) => prev + 1);
		setInput("");

		const t1 = setTimeout(() => {
			setMessages((prev) =>
				setJarvisPhase(prev, jarvisMessage.id, "looking up"),
			);
		}, PHASE_TICK_MS);
		const t2 = setTimeout(() => {
			setMessages((prev) =>
				setJarvisPhase(prev, jarvisMessage.id, "responding"),
			);
			const words = fullReply.split(/\s+/).filter(Boolean);
			let wordIndex = 0;
			const streamInterval = setInterval(() => {
				if (wordIndex >= words.length) {
					clearInterval(streamInterval);
					setMessages((prev) => setJarvisPhase(prev, jarvisMessage.id, "done"));
					return;
				}
				const chunk = words
					.slice(wordIndex, wordIndex + WORDS_PER_CHUNK)
					.join(" ");
				wordIndex += WORDS_PER_CHUNK;
				setMessages((prev) => appendJarvisText(prev, jarvisMessage.id, chunk));
			}, STREAM_TICK_MS);
			pendingTimers.current.push(streamInterval);
		}, PHASE_TICK_MS * 2);
		pendingTimers.current.push(t1, t2);
	}, [input, roundRobinIndex]);

	const clearConversation = useCallback(() => {
		cancelPendingTimers();
		setMessages([]);
		setRoundRobinIndex(0);
	}, [cancelPendingTimers]);

	const title = messages[0]?.author === "user" ? messages[0].text : "";

	const value = useMemo<ChatContextValue>(
		() => ({
			messages,
			title,
			input,
			setInput,
			sendMessage,
			clearConversation,
		}),
		[messages, title, input, sendMessage, clearConversation],
	);

	return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
	const ctx = useContext(ChatContext);
	if (ctx === null) throw new Error("useChat must be used inside ChatProvider");
	return ctx;
}
