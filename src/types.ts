export type UserMessage = {
	id: string;
	author: "user";
	text: string;
};

export type JarvisMessage = {
	id: string;
	author: "jarvis";
	text: string;
};

export type Message = UserMessage | JarvisMessage;
