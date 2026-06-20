import { useNavigate } from "react-router-dom";
import { useChat } from "./ChatContext";

export function Header() {
	const { title, clearConversation } = useChat();
	const navigate = useNavigate();

	const handleBack = () => {
		clearConversation();
		navigate("/");
	};

	const handleNew = () => {
		clearConversation();
	};

	return (
		<header className="sticky top-0 z-10 flex h-14 items-center bg-white px-2">
			<button
				type="button"
				onClick={handleBack}
				aria-label="Back to start"
				className="absolute left-2 flex h-10 w-10 cursor-pointer border border-gray-300 items-center justify-center text-black hover:bg-gray-100"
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
				{title ? title : "New chat"}
			</div>
			<button
				type="button"
				onClick={handleNew}
				aria-label="New conversation"
				className="absolute right-2 flex h-10 w-10 cursor-pointer items-center justify-center text-black border border-gray-300 hover:bg-gray-100"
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
		</header>
	);
}
