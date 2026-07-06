"use client";

import { useState } from "react";

type FoxSpiritProps = {
  compact?: boolean;
};

export function FoxSpirit({ compact = false }: FoxSpiritProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className={`fox-wrap ${compact ? "scale-75" : ""}`}>
      <button
        type="button"
        aria-label="小狐狸灵使"
        className="fox-button"
        onClick={() => setIsOpen((value) => !value)}
      >
        <svg className="fox-spirit" viewBox="0 0 180 170" role="img" aria-hidden="true">
          <path
            className="fox-tail"
            d="M128 95c34-18 38-56 18-74-18 12-23 32-18 51-12-19-29-24-44-17 8 27 25 42 44 40Z"
            fill="#f4d99c"
            stroke="#7e5b2c"
            strokeWidth="4"
            strokeLinecap="round"
          />
          <path d="M151 23c8 14 7 29-5 43" fill="none" stroke="#9b231f" strokeWidth="6" strokeLinecap="round" />
          <path
            d="M52 76c-8-20-17-33-30-42-4 20 2 36 15 48"
            fill="#fff8e8"
            stroke="#7e5b2c"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <path
            d="M109 76c8-20 17-33 30-42 4 20-2 36-15 48"
            fill="#fff8e8"
            stroke="#7e5b2c"
            strokeWidth="4"
            strokeLinejoin="round"
          />
          <ellipse cx="82" cy="91" rx="55" ry="48" fill="#fff8e8" stroke="#7e5b2c" strokeWidth="4" />
          <path d="M58 96c8 8 39 8 48 0" fill="none" stroke="#7e5b2c" strokeWidth="4" strokeLinecap="round" />
          <g className="fox-eyes">
            <path d="M55 83c6-4 12-4 17 0" fill="none" stroke="#1f1b17" strokeWidth="4" strokeLinecap="round" />
            <path d="M92 83c6-4 12-4 17 0" fill="none" stroke="#1f1b17" strokeWidth="4" strokeLinecap="round" />
          </g>
          <path d="M76 91l7 6 7-6" fill="none" stroke="#9b231f" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="82" cy="121" r="11" fill="#3a7965" stroke="#7e5b2c" strokeWidth="4" />
          <path d="M67 112c10 9 21 9 31 0" fill="none" stroke="#7e5b2c" strokeWidth="4" strokeLinecap="round" />
          <path d="M45 116c-10 9-19 13-30 10" fill="none" stroke="#7e5b2c" strokeWidth="4" strokeLinecap="round" />
          <path d="M118 116c9 8 19 12 29 8" fill="none" stroke="#7e5b2c" strokeWidth="4" strokeLinecap="round" />
        </svg>
      </button>
      {isOpen ? (
        <div className="fox-bubble">
          今日灵签提醒：先把一个灵感变成行动，好运才会慢慢靠近你。
        </div>
      ) : null}
    </div>
  );
}
