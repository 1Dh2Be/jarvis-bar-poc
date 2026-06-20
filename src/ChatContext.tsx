import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useMemo,
	useState,
} from "react";
import { cannedReplies } from "./replies";
import type { Message } from "./types";

type ChatContextValue = {
	messages: Message[];
	title: string;
	input: string;
	setInput: (value: string) => void;
	sendMessage: () => void;
	clearConversation: () => void;
};

const ChatContext = createContext<ChatContextValue | null>(null);

let nextId = 0;
const makeId = () => {
	nextId += 1;
	return String(nextId);
};

export function ChatProvider({ children }: { children: ReactNode }) {
	const [messages, setMessages] = useState<Message[]>([]);
	const [input, setInput] = useState("");
	const [roundRobinIndex, setRoundRobinIndex] = useState(0);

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
		};

		setMessages((prev) => [...prev, userMessage, jarvisMessage]);
		setRoundRobinIndex((prev) => prev + 1);
		setInput("");
	}, [input, roundRobinIndex]);

	const clearConversation = useCallback(() => {
		setMessages([]);
		setRoundRobinIndex(0);
	}, []);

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
