"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface GameNudgeProps {
    message: string | null;
}

export function GameNudge({ message }: GameNudgeProps) {
    // We can use a local state to handle message queueing if needed, 
    // but for now let's just show whatever is passed down.

    return (
        <div className="h-8 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
                {message && (
                    <motion.div
                        key={message}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: -20, opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        className="text-sm font-bold text-yellow-400 drop-shadow-md bg-black/40 px-4 py-1 rounded-full backdrop-blur-sm"
                    >
                        {message}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
