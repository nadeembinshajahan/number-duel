"use client";

import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface KeypadProps {
    onInput: (num: string) => void;
    onDelete: () => void;
    onSubmit: () => void;
    disabled?: boolean; // Disables everything (e.g. not your turn)
    submitDisabled?: boolean; // Disables only Enter key
}

export function Keypad({ onInput, onDelete, onSubmit, disabled, submitDisabled }: KeypadProps) {
    const keys = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "DEL"];

    return (
        <div className="grid grid-cols-3 gap-2 w-full max-w-xs mx-auto mt-4">
            {keys.map((key, i) => {
                if (key === "") return <div key={i} />;

                const isDel = key === "DEL";

                return (
                    <motion.button
                        key={key}
                        whileTap={{ scale: 0.9 }}
                        onClick={() => isDel ? onDelete() : onInput(key)}
                        disabled={disabled}
                        className={cn(
                            "h-14 rounded-xl font-bold text-xl transition-colors",
                            isDel
                                ? "bg-red-500/20 text-red-500 hover:bg-red-500/30 dark:text-red-200"
                                : "bg-black/5 dark:bg-white/10 text-black dark:text-white hover:bg-black/10 dark:hover:bg-white/20",
                            disabled && "opacity-50 cursor-not-allowed"
                        )}
                    >
                        {key}
                    </motion.button>
                );
            })}
            <motion.button
                whileTap={{ scale: 0.95 }}
                onClick={onSubmit}
                disabled={disabled || submitDisabled}
                className="col-span-3 h-14 rounded-xl font-bold text-xl bg-green-500/20 text-green-600 dark:text-green-200 hover:bg-green-500/30 mt-2 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
                ENTER
            </motion.button>
        </div>
    );
}
