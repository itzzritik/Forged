import { Archivo, Host_Grotesk, Martian_Mono } from "next/font/google";

const display = Archivo({ axes: ["wdth"], display: "swap", subsets: ["latin"], variable: "--font-display" });
const prose = Host_Grotesk({ display: "swap", subsets: ["latin"], variable: "--font-prose" });
const label = Martian_Mono({ axes: ["wdth"], display: "swap", subsets: ["latin"], variable: "--font-label" });

export const fonts = `${display.variable} ${prose.variable} ${label.variable}`;
