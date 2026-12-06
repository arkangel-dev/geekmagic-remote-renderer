import CreateRenderer from "geekmagic-remote-renderer/react/create-renderer.js";
import {
	Box,
	TtfText,
	VlwText,
} from "geekmagic-remote-renderer/react/elements.js";
import { LoadFontsAsync } from "geekmagic-remote-renderer/websocket/font-manager.js";
import { config } from "dotenv";
import { useEffect, useMemo, useState } from "react";

function GenericExample() {
	return (
		<Box tb="w-[240] h-[240] items-center justify-center text-wrap text-center px-[20]">
			<TtfText fontPath={"./example_assets/raw_fonts/Jaro.ttf"} fontSize={24}>
				What fictional universe does the country of Madripoor belong to?
			</TtfText>
		</Box>
	);
}

config();

const [renderer, render] = await CreateRenderer({
	host: process.env.DISPLAY_ADDRESS as string,
	port: 81,
});

render(<GenericExample />);
