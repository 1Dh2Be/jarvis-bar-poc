import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useChat } from "./ChatContext";
import { Header } from "./Header";
import { Message } from "./Message";

export function Chat() {
	const { messages } = useChat();
	const navigate = useNavigate();

	// biome-ignore lint/correctness/useExhaustiveDependencies: mount-only check — re-running when messages.length changes would also redirect after "+" clears the conversation while on /chat
	useEffect(() => {
		if (messages.length === 0) {
			navigate("/", { replace: true });
		}
	}, []);

	return (
		<>
			<Header />
			<div className="mx-auto flex max-w-3xl flex-col gap-3 p-4">
				{messages.map((message) => (
					<Message key={message.id} message={message} />
				))}
			</div>
		</>
	);
}
