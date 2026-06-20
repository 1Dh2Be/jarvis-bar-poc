export type Phase = "thinking" | "looking up" | "responding" | "done";

export type UserMessage = {
	id: string;
	author: "user";
	text: string;
};

export type JarvisMessage = {
	id: string;
	author: "jarvis";
	text: string;
	phase: Phase;
};

export type Message = UserMessage | JarvisMessage;
