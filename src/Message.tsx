import type { JarvisMessage, Message as MessageT } from "./types";

function getPhaseLabel(phase: JarvisMessage["phase"]): string | null {
	if (phase === "thinking") return "Thinking…";
	if (phase === "looking up") return "Looking up…";
	return null;
}

export function Message({ message }: { message: MessageT }) {
	if (message.author === "user") {
		return (
			<div className="flex justify-end">
				<div className="max-w-[80%] wrap-break-word border border-gray-300 bg-gray-50 p-2 text-gray-900">
					{message.text}
				</div>
			</div>
		);
	}
	const label = getPhaseLabel(message.phase);
	return (
		<div className="flex justify-start">
			<div className="max-w-[80%] whitespace-pre-wrap wrap-break-word bg-white p-2 text-gray-900">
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
