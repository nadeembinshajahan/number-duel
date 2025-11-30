"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";

interface Player {
    id: string;
    ready: boolean;
    secret: string | null;
    guesses: { guess: string; feedback: string[] }[];
}

interface GameState {
    roomId: string;
    players: Record<string, Player>;
    status: "waiting" | "setup" | "playing" | "finished";
    config: {
        length: number;
    };
    winner: string | null;
    startTime?: number;
}

interface SocketContextType {
    socket: Socket | null;
    gameState: GameState | null;
    isConnected: boolean;
    createGame: (length: number) => Promise<string>;
    joinGame: (roomId: string) => Promise<boolean>;
    setSecret: (secret: string) => void;
    makeGuess: (guess: string) => void;
}

const SocketContext = createContext<SocketContextType | null>(null);

export function useSocket() {
    const context = useContext(SocketContext);
    if (!context) {
        throw new Error("useSocket must be used within a SocketProvider");
    }
    return context;
}

export function SocketProvider({ children }: { children: React.ReactNode }) {
    const [socket, setSocket] = useState<Socket | null>(null);
    const [gameState, setGameState] = useState<GameState | null>(null);
    const [isConnected, setIsConnected] = useState(false);

    useEffect(() => {
        const socketInstance = io();

        socketInstance.on("connect", () => {
            setIsConnected(true);
            console.log("Connected to server");
        });

        socketInstance.on("disconnect", () => {
            setIsConnected(false);
            console.log("Disconnected from server");
        });

        socketInstance.on("game_update", (game: GameState) => {
            setGameState(game);
        });

        socketInstance.on("game_start", (game: GameState) => {
            setGameState(game);
        });

        socketInstance.on("game_over", ({ winner, game }: { winner: string; game: GameState }) => {
            setGameState(game);
        });

        socketInstance.on("player_left", () => {
            alert("Opponent left the game");
            setGameState(null);
            window.location.href = "/";
        });

        setSocket(socketInstance);

        return () => {
            socketInstance.disconnect();
        };
    }, []);

    const createGame = (length: number): Promise<string> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit("create_game", { length }, ({ roomId }: { roomId: string }) => {
                resolve(roomId);
            });
        });
    };

    const joinGame = (roomId: string): Promise<boolean> => {
        return new Promise((resolve) => {
            if (!socket) return;
            socket.emit("join_game", roomId, (response: { success?: boolean; error?: string }) => {
                if (response.error) {
                    alert(response.error);
                    resolve(false);
                } else {
                    resolve(true);
                }
            });
        });
    };

    const setSecret = (secret: string) => {
        if (!socket) return;
        socket.emit("set_secret", secret);
    };

    const makeGuess = (guess: string) => {
        if (!socket) return;
        socket.emit("make_guess", guess);
    };

    return (
        <SocketContext.Provider
            value={{
                socket,
                gameState,
                isConnected,
                createGame,
                joinGame,
                setSecret,
                makeGuess,
            }}
        >
            {children}
        </SocketContext.Provider>
    );
}
