import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { Chat } from "./Chat";
import { ChatProvider } from "./ChatContext";
import { Layout } from "./Layout";
import { Root } from "./Root";

const router = createBrowserRouter([
	{
		element: <Layout />,
		children: [
			{ path: "/", element: <Root /> },
			{ path: "/chat", element: <Chat /> },
		],
	},
]);

function App() {
	return (
		<ChatProvider>
			<RouterProvider router={router} />
		</ChatProvider>
	);
}
export default App;
