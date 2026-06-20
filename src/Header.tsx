import { motion } from "motion/react";
import { useNavigate } from "react-router-dom";
import { useChat } from "./ChatContext";

const MAX_TITLE_LENGTH = 20;

export function Header() {
	const { title, clearConversation } = useChat();
	const navigate = useNavigate();
	const displayTitle =
		title.length > MAX_TITLE_LENGTH
			? `${title.slice(0, MAX_TITLE_LENGTH - 1)}…`
			: title;

	const handleBack = () => {
		clearConversation();
		navigate("/");
	};

	const handleNew = () => {
		clearConversation();
	};

	return (
		<motion.header
			initial={{ opacity: 0, y: -8 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.2, ease: "easeOut" }}
			className="flex h-14 items-center bg-white"
		>
			<button
				type="button"
				onClick={handleBack}
				aria-label="Back to start"
				className="flex h-10 w-10 cursor-pointer border border-gray-300 items-center justify-center text-black hover:bg-gray-100"
			>
				<svg
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
					aria-hidden="true"
				>
					<title>Back</title>
					<path
						d="M10 3 L5 8 L10 13"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="square"
						strokeLinejoin="miter"
					/>
				</svg>
			</button>
			<div className="w-full truncate px-14 text-center text-black text-sm">
				{displayTitle ? displayTitle : "New chat"}
			</div>
			<button
				type="button"
				onClick={handleNew}
				aria-label="New conversation"
				className="flex h-10 w-10 cursor-pointer items-center justify-center text-black border border-gray-300 hover:bg-gray-100"
			>
				<svg
					width="16"
					height="16"
					viewBox="0 0 16 16"
					fill="none"
					aria-hidden="true"
				>
					<title>New conversation</title>
					<path
						d="M8 3 V13 M3 8 H13"
						stroke="currentColor"
						strokeWidth="1.5"
						strokeLinecap="square"
					/>
				</svg>
			</button>
		</motion.header>
	);
}
