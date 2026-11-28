import CreateRenderer from "geekmagic-remote-renderer/react/create-renderer.js";
import { Box, VlwText } from "geekmagic-remote-renderer/react/elements.js";
import { LoadFontsAsync } from "geekmagic-remote-renderer/websocket/font-manager.js";
import { config } from "dotenv";
import { useEffect, useMemo, useState } from "react";

// This is a font tester example. Define the font down here...
const targetFont = "Jaro-Regular.ttf";
const fontSize = 30;

const vlwName = `${targetFont.split(".")[0]}-${fontSize}`;
const secondWord = "Hi There!";

// And then set the environment variable DEV_BLIT_MODE to true,
// This will display a shade of purple as the blit background, making it
// more visible. Once that's the case it will be easier to fine tune the
// Blit settings in the font-store.ts file
//
// UPDATE: as of a20f347866eb4b3c2fb952e50db049a3e741eb71 font blitting parameter
// description will be handled by font-manager helper class
//
// Happy rendering!

function GenericExample() {
	const [randomWord, setRandomWord] = useState("FDGGG");
	const letterList = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
	const wordLength = 9;

	const fontColor = useMemo(() => {
		return process.env.DEV_BLIT_MODE === "true" ? "#000" : "#bb4d4d";
	}, [process.env.DEV_BLIT_MODE]);

	useEffect(() => {
		const interval = setInterval(() => {
			const randomWord = Array.from(
				{ length: wordLength },
				() => letterList[Math.floor(Math.random() * letterList.length)],
			).join("");
			setRandomWord(randomWord);
		}, 1000);
		return () => clearInterval(interval);
	}, []);

	return (
		<Box tb="w-[240] h-[240] p-[5]">
			<Box tb="h-full w-full border-[#bb4d4d] items-center justify-center flex flex-col gap-[10]">
				<VlwText tb={`text-[${fontColor}]`} vlw={vlwName}>
					{randomWord}
				</VlwText>
				<VlwText tb={`text-[${fontColor}]`} vlw={vlwName}>
					{secondWord}
				</VlwText>
			</Box>
		</Box>
	);
}

config();

const [renderer, render] = await CreateRenderer({
	host: process.env.DISPLAY_ADDRESS as string,
	port: 81,
});

await LoadFontsAsync(renderer, [
	{
		fontPath: `example_assets/raw_fonts/${targetFont}`,
		vlwName,
		fontSize,
		characterSetRange: [32, 126],
	},
]);
render(<GenericExample />);
