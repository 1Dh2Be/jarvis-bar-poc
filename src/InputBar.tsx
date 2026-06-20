import { AnimatePresence, motion } from "motion/react";
import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useChat } from "./ChatContext";

export function InputBar() {
	const { input, setInput, sendMessage, messages } = useChat();
	const textareaRef = useRef<HTMLTextAreaElement>(null);
	const navigate = useNavigate();
	const [searchMode, setSearchMode] = useState(false);

	const lastMessage = messages[messages.length - 1];
	const isReplying =
		lastMessage?.author === "jarvis" && lastMessage.phase !== "done";

	useEffect(() => {
		if (!isReplying) textareaRef.current?.focus();
	}, [isReplying]);

	const canSend = input.trim() !== "" && !isReplying;

	const handleSend = () => {
		if (!canSend) return;
		sendMessage();
		navigate("/chat");
	};

	const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
		if (e.key === "Enter" && !e.shiftKey) {
			e.preventDefault();
			handleSend();
		}
	};

	return (
		<div className="flex flex-col items-end min-h-24 p-2">
			<div className="flex h-full justify-between gap-2 w-full">
				<textarea
					ref={textareaRef}
					value={input}
					onChange={(e) => setInput(e.target.value)}
					onKeyDown={handleKeyDown}
					placeholder="Ask Jarvis…"
					rows={1}
					className="flex-1 w-full resize-none p-1 outline-none field-sizing-content max-h-36"
				/>
			</div>

			<div className="flex items-end flex-1 justify-between w-full">
				<div className="flex items-center gap-1">
					<button
						type="button"
						aria-label="Attach file"
						className="flex h-8 w-8 cursor-pointer items-center justify-center text-gray-600 hover:bg-gray-100"
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							aria-hidden="true"
						>
							<title>Attach</title>
							<path
								d="M8 3 V13 M3 8 H13"
								stroke="currentColor"
								strokeWidth="1.5"
								strokeLinecap="square"
							/>
						</svg>
					</button>

					<button
						type="button"
						aria-label="Toggle search mode"
						aria-pressed={searchMode}
						onClick={() => setSearchMode((prev) => !prev)}
						className={
							searchMode
								? "flex h-8 w-8 items-center cursor-pointer justify-center bg-black text-white"
								: "flex h-8 w-8 items-center cursor-pointer justify-center text-gray-600 hover:bg-gray-100"
						}
					>
						<svg
							width="16"
							height="16"
							viewBox="0 0 16 16"
							fill="none"
							aria-hidden="true"
						>
							<title>Search the web</title>
							<circle
								cx="8"
								cy="8"
								r="6"
								stroke="currentColor"
								strokeWidth="1.25"
							/>
							<path
								d="M2 8 H14 M8 2 C5.5 5 5.5 11 8 14 M8 2 C10.5 5 10.5 11 8 14"
								stroke="currentColor"
								strokeWidth="1.25"
							/>
						</svg>
					</button>
				</div>
				<button
					type="button"
					onClick={handleSend}
					disabled={!canSend}
					aria-label={isReplying ? "Jarvis is replying" : "Send"}
					className={
						isReplying
							? "flex w-9 h-9 items-center justify-center bg-black text-white cursor-default"
							: "flex w-9 h-9 items-center justify-center transition-colors duration-150 bg-black text-white cursor-pointer disabled:cursor-default disabled:text-gray-400"
					}
				>
					<AnimatePresence mode="wait" initial={false}>
						{isReplying ? (
							<motion.svg
								key="square"
								width="20"
								height="20"
								viewBox="0 0 16 16"
								fill="currentColor"
								aria-hidden="true"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.15, ease: "easeOut" }}
							>
								<title>Jarvis is replying</title>
								<rect x="4" y="4" width="8" height="8" />
							</motion.svg>
						) : (
							<motion.svg
								key="arrow"
								width="20"
								height="20"
								viewBox="0 0 16 16"
								fill="none"
								aria-hidden="true"
								initial={{ opacity: 0 }}
								animate={{ opacity: 1 }}
								exit={{ opacity: 0 }}
								transition={{ duration: 0.15, ease: "easeOut" }}
							>
								<title>Send</title>
								<path
									d="M8 13 V3 M3 8 L8 3 L13 8"
									stroke="currentColor"
									strokeWidth="1.5"
									strokeLinecap="square"
									strokeLinejoin="miter"
								/>
							</motion.svg>
						)}
					</AnimatePresence>
				</button>
			</div>
		</div>
	);
}
