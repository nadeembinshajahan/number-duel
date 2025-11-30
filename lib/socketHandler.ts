import { Server, Socket } from "socket.io";

interface Player {
    id: string;
    ready: boolean;
    secret: string | null;
    guesses: { guess: string; feedback: string[] }[]; // feedback: 'G' (Green), 'Y' (Yellow), 'X' (Grey)
}

interface GameState {
    roomId: string;
    players: Record<string, Player>; // socket.id -> Player
    status: "waiting" | "setup" | "playing" | "finished";
    config: {
        length: number;
    };
    winner: string | null;
    startTime?: number;
}

const games = new Map<string, GameState>();

export function handleSocket(io: Server, socket: Socket) {
    // Helper to get room of socket
    const getRoomId = () => {
        return Array.from(socket.rooms).find((r) => r !== socket.id);
    };

    socket.on("create_game", (config: { length: number }, callback) => {
        const roomId = Math.random().toString(36).substring(2, 8).toUpperCase();
        const newGame: GameState = {
            roomId,
            players: {
                [socket.id]: { id: socket.id, ready: false, secret: null, guesses: [] },
            },
            status: "waiting",
            config,
            winner: null,
        };
        games.set(roomId, newGame);
        socket.join(roomId);

        // Emit update so creator gets the state immediately
        socket.emit("game_update", newGame);

        callback({ roomId });
        console.log(`Game created: ${roomId} by ${socket.id}`);
    });

    socket.on("join_game", (roomId: string, callback) => {
        const game = games.get(roomId);
        if (!game) {
            return callback({ error: "Room not found" });
        }

        // If player is already in the game, just update them
        if (game.players[socket.id]) {
            socket.emit("game_update", game);
            return callback({ success: true });
        }

        if (Object.keys(game.players).length >= 2) {
            return callback({ error: "Room full" });
        }
        if (game.status !== "waiting") {
            return callback({ error: "Game already started" });
        }

        game.players[socket.id] = { id: socket.id, ready: false, secret: null, guesses: [] };
        socket.join(roomId);

        // Only move to setup if we have 2 players
        if (Object.keys(game.players).length === 2) {
            game.status = "setup";
        }

        io.to(roomId).emit("game_update", game);
        callback({ success: true });
        console.log(`Player ${socket.id} joined ${roomId}`);
    });

    socket.on("set_secret", (secret: string) => {
        const roomId = getRoomId();
        if (!roomId) return;
        const game = games.get(roomId);
        if (!game) return;

        if (game.players[socket.id]) {
            game.players[socket.id].secret = secret;
            game.players[socket.id].ready = true;
        }

        // Check if both ready
        const allReady = Object.values(game.players).every((p) => p.ready);
        if (allReady && Object.keys(game.players).length === 2) {
            game.status = "playing";
            game.startTime = Date.now();
            io.to(roomId).emit("game_start", game);
        } else {
            io.to(roomId).emit("game_update", game);
        }
    });

    socket.on("make_guess", (guess: string) => {
        const roomId = getRoomId();
        if (!roomId) return;
        const game = games.get(roomId);
        if (!game || game.status !== "playing") return;

        const opponentId = Object.keys(game.players).find((id) => id !== socket.id);
        if (!opponentId) return;

        const opponentSecret = game.players[opponentId].secret;
        if (!opponentSecret) return;

        // Calculate feedback
        const feedback = calculateFeedback(guess, opponentSecret);

        game.players[socket.id].guesses.push({ guess, feedback });

        // Check win
        if (guess === opponentSecret) {
            game.status = "finished";
            game.winner = socket.id;
            io.to(roomId).emit("game_over", { winner: socket.id, game });
        } else {
            io.to(roomId).emit("game_update", game);
        }
    });

    socket.on("disconnect", () => {
        const roomId = getRoomId();
        if (roomId) {
            const game = games.get(roomId);
            if (game) {
                delete game.players[socket.id];
                if (Object.keys(game.players).length === 0) {
                    games.delete(roomId);
                } else {
                    // Notify other player
                    io.to(roomId).emit("player_left");
                    games.delete(roomId); // End game if one leaves for now
                }
            }
        }
    });
}

function calculateFeedback(guess: string, secret: string): string[] {
    const feedback: string[] = [];
    const secretArr = secret.split("");
    const guessArr = guess.split("");
    const usedSecretIndices = new Set<number>();

    // First pass: Green (Correct position)
    for (let i = 0; i < guessArr.length; i++) {
        if (guessArr[i] === secretArr[i]) {
            feedback[i] = "G";
            usedSecretIndices.add(i);
        } else {
            feedback[i] = ""; // Placeholder
        }
    }

    // Second pass: Yellow (Wrong position)
    for (let i = 0; i < guessArr.length; i++) {
        if (feedback[i] !== "G") {
            const foundIndex = secretArr.findIndex((char, index) => char === guessArr[i] && !usedSecretIndices.has(index));
            if (foundIndex !== -1) {
                feedback[i] = "Y";
                usedSecretIndices.add(foundIndex);
            } else {
                feedback[i] = "X";
            }
        }
    }

    return feedback;
}
