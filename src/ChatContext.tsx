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

let nextId = 0;
const makeId = () => {
	nextId += 1;
	return String(nextId);
};

const setJarvisPhase = (prev: Message[], id: string, phase: Phase): Message[] =>
	prev.map((m) => (m.id === id && m.author === "jarvis" ? { ...m, phase } : m));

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
		const jarvisMessage: Message = {
			id: makeId(),
			author: "jarvis",
			text: cannedReplies[roundRobinIndex % cannedReplies.length],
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
			setMessages((prev) => setJarvisPhase(prev, jarvisMessage.id, "done"));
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
