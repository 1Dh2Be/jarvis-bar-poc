import { Outlet } from "react-router-dom";
import { InputBar } from "./InputBar";

export function Layout() {
	return (
		<div className="flex h-screen w-screen flex-col bg-white px-5 py-3">
			<main className="min-h-0 flex-1 overflow-y-auto">
				<Outlet />
			</main>
			<div className="p-4 h-fit">
				<div className="mx-auto max-w-3xl bg-gray-50">
					<InputBar />
				</div>
			</div>
		</div>
	);
}
