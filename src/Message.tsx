import type { JarvisMessage, Message as MessageT } from "./types";

const phaseLabel: Record<JarvisMessage["phase"], string | null> = {
	thinking: "Thinking…",
	"looking up": "Looking up…",
	done: null,
};

export function Message({ message }: { message: MessageT }) {
	if (message.author === "user") {
		return (
			<div className="flex justify-end">
				<div className="max-w-[80%] border border-gray-300 bg-gray-50 p-2 text-gray-900">
					{message.text}
				</div>
			</div>
		);
	}
	const label = phaseLabel[message.phase];
	return (
		<div className="flex justify-start">
			<div className="max-w-[80%] bg-white p-2 text-gray-900">
				{label === null ? (
					message.text
				) : (
					<span key={label} className="phase-sweep italic">
						{label}
					</span>
				)}
			</div>
		</div>
	);
}
