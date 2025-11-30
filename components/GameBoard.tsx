"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface GameBoardProps {
    guesses: { guess: string; feedback: string[] }[];
    currentGuess: string;
    length: number;
}

export function GameBoard({ guesses, currentGuess, length }: GameBoardProps) {
    // Create empty rows for remaining attempts (optional, or just show current + past)
    // Let's show past guesses + current guess row

    return (
        <div className="flex flex-col gap-2 w-full max-w-md mx-auto overflow-y-auto max-h-[50vh] p-2">
            {guesses.map((g, i) => (
                <div key={i} className="flex justify-center gap-2">
                    {g.guess.split("").map((char, j) => (
                        <div
                            key={j}
                            className={cn(
                                "w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center font-bold text-xl border-2",
                                g.feedback[j] === "G" ? "bg-green-500/50 border-green-500 text-white" :
                                    g.feedback[j] === "Y" ? "bg-yellow-500/50 border-yellow-500 text-white" :
                                        "bg-white/5 border-white/10 text-white/50"
                            )}
                        >
                            {char}
                        </div>
                    ))}
                </div>
            ))}

            {/* Current Guess Row */}
            <div className="flex justify-center gap-2">
                {Array.from({ length }).map((_, i) => {
                    const char = currentGuess[i] || "";
                    return (
                        <motion.div
                            key={i}
                            initial={false}
                            animate={char ? { scale: [1, 1.1, 1], borderColor: "rgba(255,255,255,0.5)" } : {}}
                            className={cn(
                                "w-10 h-10 sm:w-12 sm:h-12 rounded-lg flex items-center justify-center font-bold text-xl border-2 transition-colors",
                                char ? "bg-white/10 border-white/50 text-white" : "bg-transparent border-white/10"
                            )}
                        >
                            {char}
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
}
