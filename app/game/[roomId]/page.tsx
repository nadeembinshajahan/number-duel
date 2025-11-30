"use client";

import { useEffect, useState, useRef } from "react";
import { useSocket } from "@/context/SocketContext";
import { useParams, useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Keypad } from "@/components/Keypad";
import { GameBoard } from "@/components/GameBoard";
import { GameTimer } from "@/components/GameTimer";
import { GameNudge } from "@/components/GameNudge";
import { cn } from "@/lib/utils";

export default function GamePage() {
    const { socket, gameState, joinGame, setSecret, makeGuess } = useSocket();
    const params = useParams();
    const roomId = params.roomId as string;
    const router = useRouter();

    const [currentInput, setCurrentInput] = useState("");
    const [joined, setJoined] = useState(false);
    const [nudgeMessage, setNudgeMessage] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    // Track previous guesses length to detect new guesses
    const prevOpponentGuessesLen = useRef(0);

    useEffect(() => {
        if (!socket) return;

        // Attempt to join if not already in state
        if (!gameState || gameState.roomId !== roomId) {
            joinGame(roomId).then((success) => {
                if (!success) {
                    router.push("/");
                } else {
                    setJoined(true);
                }
            });
        } else {
            setJoined(true);
        }
    }, [socket, roomId, gameState, joinGame, router]);

    // Nudge Logic
    useEffect(() => {
        if (!gameState || !socket) return;

        const opponent = Object.values(gameState.players).find(p => p.id !== socket.id);
        if (!opponent) return;

        if (opponent.guesses.length > prevOpponentGuessesLen.current) {
            const lastGuess = opponent.guesses[opponent.guesses.length - 1];
            const correctCount = lastGuess.feedback.filter(f => f === "G").length;
            const remaining = gameState.config.length - correctCount;

            if (correctCount > 0) {
                setNudgeMessage(`Opponent found ${correctCount} numbers! ${remaining} to go!`);
                // Clear message after 3 seconds
                const timer = setTimeout(() => setNudgeMessage(null), 3000);
                return () => clearTimeout(timer);
            }
        }
        prevOpponentGuessesLen.current = opponent.guesses.length;
    }, [gameState, socket]);

    if (!gameState || !joined) {
        return <div className="text-white text-2xl font-bold animate-pulse">Connecting...</div>;
    }

    const myPlayer = gameState.players[socket?.id || ""];
    const opponent = Object.values(gameState.players).find(p => p.id !== socket?.id);

    const handleInput = (num: string) => {
        if (currentInput.length < gameState.config.length) {
            setCurrentInput(prev => prev + num);
        }
    };

    const handleDelete = () => {
        setCurrentInput(prev => prev.slice(0, -1));
    };

    const handleSubmit = () => {
        if (currentInput.length !== gameState.config.length) return;

        if (gameState.status === "setup") {
            setSecret(currentInput);
            setCurrentInput("");
        } else if (gameState.status === "playing") {
            makeGuess(currentInput);
            setCurrentInput("");
        }
    };

    const handleShare = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="w-full max-w-lg flex flex-col items-center gap-4 sm:gap-6">
            {/* Header Info */}
            <div className="w-full flex justify-between items-center glass-panel p-3 sm:p-4 rounded-2xl relative">
                <div className="flex flex-col">
                    <span className="text-xs text-white/50 uppercase tracking-wider">Room</span>
                    <span className="text-xl font-mono font-bold">{roomId}</span>
                </div>

                {/* Center Nudge Area */}
                <div className="absolute left-1/2 -translate-x-1/2 top-1/2 -translate-y-1/2 w-full max-w-[200px]">
                    <GameNudge message={nudgeMessage} />
                </div>

                <div className="flex flex-col items-end">
                    {gameState.status === "playing" && gameState.startTime ? (
                        <GameTimer startTime={gameState.startTime} />
                    ) : (
                        <>
                            <span className="text-xs text-white/50 uppercase tracking-wider">Status</span>
                            <span className={cn(
                                "font-bold",
                                gameState.status === "playing" ? "text-green-400" : "text-yellow-400"
                            )}>
                                {gameState.status === "waiting" ? "Waiting" :
                                    gameState.status === "setup" ? "Setup" :
                                        "Game Over"}
                            </span>
                        </>
                    )}
                </div>
            </div>

            <AnimatePresence mode="wait">
                {gameState.status === "waiting" && (
                    <motion.div
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="text-center p-8 glass-panel rounded-3xl w-full"
                    >
                        <div className="animate-spin text-4xl mb-4">⏳</div>
                        <h2 className="text-2xl font-bold mb-2">Waiting for Player 2</h2>
                        <p className="text-white/50 mb-6">Share this link to invite a friend:</p>

                        <button
                            onClick={handleShare}
                            className="flex items-center justify-center gap-2 w-full py-3 bg-white/10 hover:bg-white/20 rounded-xl transition-all font-mono text-sm sm:text-base"
                        >
                            {window.location.href}
                            <span className="bg-white text-black px-2 py-0.5 rounded text-xs font-bold">
                                {copied ? "COPIED!" : "COPY"}
                            </span>
                        </button>
                    </motion.div>
                )}

                {gameState.status === "setup" && (
                    <motion.div
                        key="setup"
                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                        className="w-full"
                    >
                        {!myPlayer.ready ? (
                            <div className="glass-panel p-6 rounded-3xl text-center">
                                <h2 className="text-2xl font-bold mb-4">Set Your Secret</h2>
                                <p className="text-white/50 mb-6">Enter a {gameState.config.length}-digit number for your opponent to guess.</p>

                                <div className="text-4xl font-mono font-bold tracking-widest mb-8 h-12">
                                    {currentInput.padEnd(gameState.config.length, "_")}
                                </div>

                                <Keypad
                                    onInput={handleInput}
                                    onDelete={handleDelete}
                                    onSubmit={handleSubmit}
                                    submitDisabled={currentInput.length !== gameState.config.length}
                                />
                            </div>
                        ) : (
                            <div className="text-center p-8 glass-panel rounded-3xl">
                                <div className="text-green-400 text-4xl mb-4">✓</div>
                                <h2 className="text-2xl font-bold mb-2">Secret Set!</h2>
                                <p className="text-white/50">Waiting for opponent...</p>
                            </div>
                        )}
                    </motion.div>
                )}

                {gameState.status === "playing" && (
                    <motion.div
                        key="playing"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                        className="w-full flex flex-col gap-4"
                    >
                        {/* Opponent Progress (Mini View) */}
                        <div className="glass-panel p-3 rounded-xl flex justify-between items-center">
                            <span className="text-sm font-bold text-white/70">Opponent</span>
                            <div className="flex gap-1">
                                {opponent?.guesses.map((_, i) => (
                                    <div key={i} className="w-2 h-2 rounded-full bg-red-500/50" />
                                ))}
                            </div>
                        </div>

                        {/* My Board */}
                        <div className="glass-panel p-4 rounded-3xl min-h-[400px] flex flex-col justify-between">
                            <GameBoard
                                guesses={myPlayer.guesses}
                                currentGuess={currentInput}
                                length={gameState.config.length}
                            />

                            <Keypad
                                onInput={handleInput}
                                onDelete={handleDelete}
                                onSubmit={handleSubmit}
                                submitDisabled={currentInput.length !== gameState.config.length}
                            />
                        </div>
                    </motion.div>
                )}

                {gameState.status === "finished" && (
                    <motion.div
                        key="finished"
                        initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                        className="text-center p-8 glass-panel rounded-3xl"
                    >
                        <h2 className="text-4xl font-black mb-4">
                            {gameState.winner === socket?.id ? (
                                <span className="text-green-400 drop-shadow-[0_0_10px_rgba(74,222,128,0.5)]">VICTORY!</span>
                            ) : (
                                <span className="text-red-400 drop-shadow-[0_0_10px_rgba(248,113,113,0.5)]">DEFEAT</span>
                            )}
                        </h2>
                        <p className="text-xl mb-8">
                            {gameState.winner === socket?.id ? "You guessed it first!" : "Opponent was faster."}
                        </p>

                        <div className="bg-black/20 p-4 rounded-xl mb-6">
                            <p className="text-sm text-white/50 mb-1">Opponent's Secret</p>
                            <p className="text-3xl font-mono font-bold">{opponent?.secret}</p>
                        </div>

                        <button
                            onClick={() => router.push("/")}
                            className="w-full py-4 bg-white text-black font-bold rounded-xl hover:bg-white/90 transition-all"
                        >
                            Play Again
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
