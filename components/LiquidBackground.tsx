"use client";

import React from "react";

export function LiquidBackground() {
    return (
        <div className="liquid-bg">
            <div className="blob blob-1" />
            <div className="blob blob-2" />
            <div className="blob blob-3" />
            <div className="absolute inset-0 bg-white/10 dark:bg-black/20 backdrop-blur-[100px]" />
        </div>
    );
}
