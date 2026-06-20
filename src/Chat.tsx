import { useChat } from "./ChatContext";
import { Message } from "./Message";

export function Chat() {
	const { messages } = useChat();
	return (
		<div className="mx-auto flex max-w-3xl flex-col gap-3 p-4">
			{messages.map((message) => (
				<Message key={message.id} message={message} />
			))}
		</div>
	);
}
