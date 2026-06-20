import { AnimatePresence, motion } from "motion/react";
import type { JarvisMessage, Message as MessageT } from "./types";

function getPhaseLabel(phase: JarvisMessage["phase"]): string | null {
	if (phase === "thinking") return "Thinking…";
	if (phase === "looking up") return "Looking up…";
	return null;
}

const enterTransition = { duration: 0.2, ease: "easeOut" } as const;
const labelTransition = { duration: 0.15, ease: "easeOut" } as const;

export function Message({ message }: { message: MessageT }) {
	if (message.author === "user") {
		return (
			<motion.div
				initial={{ opacity: 0, y: 8 }}
				animate={{ opacity: 1, y: 0 }}
				transition={enterTransition}
				className="flex justify-end"
			>
				<div className="max-w-[80%] wrap-break-word border border-gray-300 bg-gray-50 p-2 text-gray-900">
					{message.text}
				</div>
			</motion.div>
		);
	}
	const label = getPhaseLabel(message.phase);
	return (
		<motion.div
			initial={{ opacity: 0, y: 8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={enterTransition}
			className="flex justify-start"
		>
			<div className="max-w-[80%] whitespace-pre-wrap wrap-break-word bg-white p-2 text-gray-900">
				<AnimatePresence mode="wait" initial={false}>
					{label === null ? (
						<motion.span
							key="reply"
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							transition={labelTransition}
						>
							{message.text}
						</motion.span>
					) : (
						<motion.span
							key={label}
							initial={{ opacity: 0 }}
							animate={{ opacity: 1 }}
							exit={{ opacity: 0 }}
							transition={labelTransition}
							className="phase-sweep italic"
						>
							{label}
						</motion.span>
					)}
				</AnimatePresence>
			</div>
		</motion.div>
	);
}
