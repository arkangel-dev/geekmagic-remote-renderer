import CreateRenderer from "geekmagic-remote-renderer/react/create-renderer.js";
import { Box, TtfText } from "geekmagic-remote-renderer/react/elements.js";
import { useButton } from "geekmagic-remote-renderer/react/hooks.js";
import { config } from "dotenv";
import { useState } from "react";

function App() {
	const [count, setCount] = useState(0);

	// 10 refers to GPIO pin 10, not 
	// the 10th pin on the ESP12F board
	useButton({
		pin: 10, 
		onPress: () => setCount((prev) => prev + 1),
		onLongPress: () => setCount(0),
	});

	return (
		<Box tb={"p-[20] flex items-center justify-center h-full"}>
			<TtfText
				fontPath={"./example_assets/raw_fonts/SankofaDisplay.ttf"}
				fontSize={150}
			>
				{count}
			</TtfText>
		</Box>
	);
}

config();
const [_, render] = await CreateRenderer({
	host: process.env.DISPLAY_ADDRESS as string,
	port: 81,
});

render(<App />);
