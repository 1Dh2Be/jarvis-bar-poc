import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useChat } from "./ChatContext";
import { Header } from "./Header";
import { Message } from "./Message";

const STICK_THRESHOLD_PX = 50;

export function Chat() {
	const { messages } = useChat();
	const navigate = useNavigate();
	const scrollRef = useRef<HTMLDivElement>(null);
	const stickToBottomRef = useRef(true);
	const userMsgCountRef = useRef(0);

	// biome-ignore lint/correctness/useExhaustiveDependencies: mount-only check — re-running when messages.length changes would also redirect after "+" clears the conversation while on /chat
	useEffect(() => {
		if (messages.length === 0) {
			navigate("/", { replace: true });
		}
	}, []);

	useEffect(() => {
		const userCount = messages.filter((m) => m.author === "user").length;
		if (userCount > userMsgCountRef.current) {
			// A fresh user-sent Message: always scroll into view even if the user
			// had scrolled up. Re-engages auto-stick for the incoming Jarvis reply.
			stickToBottomRef.current = true;
		}
		userMsgCountRef.current = userCount;

		if (!stickToBottomRef.current) return;
		const el = scrollRef.current;
		if (!el) return;
		el.scrollTop = el.scrollHeight;
	}, [messages]);

	const handleScroll = () => {
		const el = scrollRef.current;
		if (!el) return;
		const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
		stickToBottomRef.current = distanceFromBottom <= STICK_THRESHOLD_PX;
	};

	return (
		<div className="flex h-full flex-col">
			<Header />
			<div
				ref={scrollRef}
				onScroll={handleScroll}
				className="min-h-0 flex-1 overflow-y-auto"
			>
				<div className="mx-auto flex max-w-3xl flex-col gap-3 p-4">
					{messages.map((message) => (
						<Message key={message.id} message={message} />
					))}
				</div>
			</div>
		</div>
	);
}
