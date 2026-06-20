import type { Message as MessageT } from "./types";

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
	return (
		<div className="flex justify-start">
			<div className="max-w-[80%] bg-white p-2 text-gray-900">
				{message.text}
			</div>
		</div>
	);
}
