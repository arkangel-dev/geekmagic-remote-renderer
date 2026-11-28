import CreateRenderer from "geekmagic-remote-renderer/react/create-renderer.js";
import { Box, Column, VlwText } from "geekmagic-remote-renderer/react/elements.js";
import { config } from "dotenv";
import { useEffect, useState } from "react";
import { LoadFontsAsync } from "../gm-renderer/font-manager.js";

/**
 * A simple React component demonstrating custom font usage.
 * Note: Text wrapping is not supported yet!
 */
function ReactCustomFontExample() {
	const randomNumber = () =>
		Math.floor(Math.random() * 100)
			.toString()
			.padStart(2, "0");

	const [numbers, setNumbers] = useState([
		randomNumber(),
		randomNumber(),
		randomNumber(),
		randomNumber(),
	]);

	useEffect(() => {
		const timers = numbers.map((_, index) => {
			const update = () => {
				setNumbers((prev) => {
					const next = [...prev];
					next[index] = randomNumber();
					return next;
				});
				const delay = 250 + Math.random() * 170;
				timers[index] = setTimeout(update, delay);
			};
			const delay = 250 + Math.random() * 170;
			return setTimeout(update, delay);
		});

		return () => {
			timers.forEach(clearTimeout);
		};
	}, []);

	return (
		<Box tb="w-[240] h-[240] flex flex-row justify-center gap-[20] text-[#ff6464]">
			<Column spacing={20} align="center" justify="center">
				<VlwText vlw="SankofaDisplay-Big">{numbers[0]}</VlwText>
				<VlwText vlw="SankofaDisplay-Big">{numbers[1]}</VlwText>
			</Column>

			<Column spacing={20} align="center" justify="center">
				<VlwText vlw="SankofaDisplay-Big">{numbers[2]}</VlwText>
				<VlwText vlw="SankofaDisplay-Big">{numbers[3]}</VlwText>
			</Column>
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
		fontPath: `example_assets/raw_fonts/SankofaDisplay-Regular.ttf`,
		vlwName: "SankofaDisplay-Big",
		fontSize: 80,
		characterSetRange: [32, 126],
	},
]);
render(<ReactCustomFontExample />);
