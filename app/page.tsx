"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useSocket } from "@/context/SocketContext";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";

export default function Home() {
  const { createGame, joinGame } = useSocket();
  const router = useRouter();
  const [mode, setMode] = useState<"menu" | "create" | "join">("menu");
  const [length, setLength] = useState(4);
  const [roomId, setRoomId] = useState("");
  const [loading, setLoading] = useState(false);

  const handleCreate = async () => {
    setLoading(true);
    const id = await createGame(length);
    router.push(`/game/${id}`);
  };

  const handleJoin = async () => {
    if (!roomId) return;
    setLoading(true);
    const success = await joinGame(roomId.toUpperCase());
    if (success) {
      router.push(`/game/${roomId.toUpperCase()}`);
    } else {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-md">
      <motion.h1
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-white to-white/50 mb-12 tracking-tighter drop-shadow-lg"
      >
        NUMBER<br />DUEL
      </motion.h1>

      <div className="w-full glass-panel p-8 rounded-3xl relative overflow-hidden">
        <AnimatePresence mode="wait">
          {mode === "menu" && (
            <motion.div
              key="menu"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-4"
            >
              <Button onClick={() => setMode("create")} variant="primary">
                Create Game
              </Button>
              <Button onClick={() => setMode("join")} variant="secondary">
                Join Game
              </Button>
            </motion.div>
          )}

          {mode === "create" && (
            <motion.div
              key="create"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-6"
            >
              <div className="text-center">
                <h2 className="text-xl font-bold mb-2">Secret Length</h2>
                <div className="flex justify-center gap-2">
                  {[3, 4, 5, 6, 7, 8].map((l) => (
                    <button
                      key={l}
                      onClick={() => setLength(l)}
                      className={cn(
                        "w-10 h-10 rounded-full font-bold transition-all",
                        length === l
                          ? "bg-white text-black scale-110 shadow-lg"
                          : "bg-white/10 hover:bg-white/20"
                      )}
                    >
                      {l}
                    </button>
                  ))}
                </div>
              </div>
              <Button onClick={handleCreate} disabled={loading} variant="primary">
                {loading ? "Creating..." : "Start Game"}
              </Button>
              <button
                onClick={() => setMode("menu")}
                className="text-white/50 hover:text-white text-sm mt-2"
              >
                Back
              </button>
            </motion.div>
          )}

          {mode === "join" && (
            <motion.div
              key="join"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="flex flex-col gap-6"
            >
              <div>
                <label className="block text-sm font-bold mb-2 ml-1">Room Code</label>
                <input
                  type="text"
                  value={roomId}
                  onChange={(e) => setRoomId(e.target.value.toUpperCase())}
                  placeholder="XY12AB"
                  className="w-full bg-black/20 border-2 border-white/10 rounded-xl px-4 py-3 text-2xl font-mono text-center focus:outline-none focus:border-white/50 transition-colors placeholder:text-white/10"
                  maxLength={6}
                />
              </div>
              <Button onClick={handleJoin} disabled={loading || roomId.length < 6} variant="primary">
                {loading ? "Joining..." : "Join Game"}
              </Button>
              <button
                onClick={() => setMode("menu")}
                className="text-white/50 hover:text-white text-sm mt-2"
              >
                Back
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

function Button({ children, variant = "primary", className, ...props }: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" }) {
  return (
    <button
      className={cn(
        "w-full py-4 rounded-xl font-bold text-lg transition-all active:scale-95",
        variant === "primary"
          ? "bg-white text-black hover:bg-white/90 shadow-[0_0_20px_rgba(255,255,255,0.3)]"
          : "bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/10",
        className
      )}
      {...props}
    >
      {children}
    </button>
  );
}
