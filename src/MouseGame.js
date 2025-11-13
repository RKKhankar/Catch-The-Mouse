import React, { useState, useEffect, useRef, useCallback } from "react";
import "./Mouse.css";
import cheeseImg from "./assets/cheese.png";
import clickSound from "./assets/click.mp3";
import boogerMouse from "./assets/booger.jpg";
import cheesebellyMouse from "./assets/cheesebelly.jpg";
import sniffsnoutMouse from "./assets/sniffsnout.jpg";

const avatars = [
  { name: "Booger 🕶️", src: boogerMouse },
  { name: "Cheesebelly 👨‍🍳", src: cheesebellyMouse },
  { name: "Sniffsnout 🧭", src: sniffsnoutMouse },
];

const quotes = [
  "You're doing amazing! 🌟",
  "Keep going, champion! 💪",
  "Every click counts! 🎯",
  "You're unstoppable! 🚀",
  "Believe in your whiskers! 🐭",
];

const getGreetingByReaction = (ms) => {
  if (ms < 500) return "⚡ Lightning Mouse Hunter!";
  if (ms < 1000) return "🐁 Speedy Squeaker!";
  if (ms < 2000) return "🐭 Quick Whiskers!";
  if (ms < 3000) return "🧀 Cheesy Chaser!";
  return "🐢 Slow but Steady!";
};

const MouseGame = () => {
  const [position, setPosition] = useState({ top: 100, left: 100 });
  const [cheesePos, setCheesePos] = useState({ top: 200, left: 200 });
  const [score, setScore] = useState(0);
  const [cheeseScore, setCheeseScore] = useState(0);
  const [misses, setMisses] = useState(0);
  const [message, setMessage] = useState("");
  const [quote, setQuote] = useState("");
  const [timeLeft, setTimeLeft] = useState(60);
  const [selectedAvatarIndex, setSelectedAvatarIndex] = useState(0);
  const [level, setLevel] = useState(1);
  const [gameStarted, setGameStarted] = useState(false);
  const [reactionTime, setReactionTime] = useState(2000);
  const [avatarChosen, setAvatarChosen] = useState(false);
  const [countdown, setCountdown] = useState(0); // new countdown state

  const audioRef = useRef(null);
  const reactionTimeoutRef = useRef(null);
  const gameIntervalRef = useRef(null);
  const lastMoveTimeRef = useRef(Date.now());

  useEffect(() => {
    audioRef.current = new Audio(clickSound);
  }, []);

  const getRandomPosition = (width = 100, height = 100) => {
    const maxTop = window.innerHeight - height - 20;
    const maxLeft = window.innerWidth - width - 20;
    return {
      top: Math.random() * maxTop,
      left: Math.random() * maxLeft,
    };
  };

  const moveMouse = useCallback(() => {
    setPosition(getRandomPosition(100, 100));
    lastMoveTimeRef.current = Date.now();

    clearTimeout(reactionTimeoutRef.current);
    reactionTimeoutRef.current = setTimeout(() => {
      setMisses((m) => {
        const newMiss = m + 1;
        setMessage("❌ You missed the mouse!");
        setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
        document.querySelector(".game-area")?.classList.add("missed");
        setTimeout(() => {
          document.querySelector(".game-area")?.classList.remove("missed");
        }, 200);
        return newMiss;
      });
      moveMouse();
    }, reactionTime);
  }, [reactionTime]);

  const moveCheese = useCallback(() => {
    setCheesePos(getRandomPosition(70, 70));
  }, []);

  const handleMouseClick = () => {
    if (!gameStarted) return;

    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
    }

    clearTimeout(reactionTimeoutRef.current);

    const rt = Date.now() - lastMoveTimeRef.current;
    setMessage(getGreetingByReaction(rt));
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    setScore((s) => s + 1);

    setLevel((lvl) => {
      const newScore = score + 1;
      if (newScore % 5 === 0) {
        setReactionTime((r) => Math.max(700, r - 300));
        return lvl + 1;
      }
      return lvl;
    });

    moveMouse();
  };

  const handleCheeseClick = () => {
    if (!gameStarted) return;
    setCheeseScore((s) => s + 1);
    setMessage("🧀 Yum! Cheese collected!");
    setQuote(quotes[Math.floor(Math.random() * quotes.length)]);
    moveCheese();
  };

  const restartGame = () => {
    setScore(0);
    setCheeseScore(0);
    setMisses(0);
    setMessage("");
    setQuote("");
    setTimeLeft(60);
    setLevel(1);
    setReactionTime(2000);
    setGameStarted(false);
    setAvatarChosen(false);
    setCountdown(0);
    clearInterval(gameIntervalRef.current);
    clearTimeout(reactionTimeoutRef.current);
  };

  const startCountdown = () => {
    setCountdown(3);
    let counter = 3;
    const interval = setInterval(() => {
      counter--;
      if (counter > 0) {
        setCountdown(counter);
      } else {
        clearInterval(interval);
        setCountdown("Go!");
        setTimeout(() => {
          setCountdown(0);
          setGameStarted(true);
          moveMouse();
          moveCheese();
        }, 800);
      }
    }, 1000);
  };

  const gameOver = timeLeft <= 0 || misses >= 5;

  useEffect(() => {
    if (gameStarted) {
      const id = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            clearInterval(id);
            clearTimeout(reactionTimeoutRef.current);
            return 0;
          }
          return t - 1;
        });
      }, 1000);
      gameIntervalRef.current = id;
      return () => clearInterval(id);
    }
  }, [gameStarted]);

  useEffect(() => {
    if (gameOver) {
      clearInterval(gameIntervalRef.current);
      clearTimeout(reactionTimeoutRef.current);
    }
  }, [gameOver]);

  return (
    <div className="game-area">
      <div className="container text-center py-3">
        <h2 className="display-5 fw-bold text-light">
          🐹Mouse Mayhem – Squeaky Fun for Children’s Day🐭
        </h2>

        {/* Avatar Selection Step */}
        {!avatarChosen ? (
          <div className="mb-3">
            <label className="form-label text-light">Choose Your Mouse:</label>
            <select
              className="form-select w-auto mx-auto"
              onChange={(e) => setSelectedAvatarIndex(Number(e.target.value))}
              value={selectedAvatarIndex}
            >
              {avatars.map((a, i) => (
                <option key={i} value={i}>
                  {a.name}
                </option>
              ))}
            </select>

            <div className="avatar-scroll mt-4">
              {avatars.map((a, i) => (
                <div
                  key={i}
                  className={`avatar-card ${
                    i === selectedAvatarIndex ? "selected" : ""
                  }`}
                >
                  <img src={a.src} alt={a.name} />
                  <div className="fw-bold">{a.name}</div>
                </div>
              ))}
            </div>

            <button
              className="btn btn-success mt-4"
              onClick={() => {
                setAvatarChosen(true);
                startCountdown();
              }}
            >
              ✅ Start Game
            </button>
          </div>
        ) : countdown ? (
          <div className="countdown-text text-light display-2 fw-bold mt-5">
            {countdown}
          </div>
        ) : (
          <>
            <div className="stats-box rounded p-3 mb-3 shadow">
              <p>⏱️ Time Left: {timeLeft}s</p>
              <p>🎯 Score: {score}</p>
              <p>🧀 Cheese: {cheeseScore}</p>
              <p>❌ Misses: {misses}</p>
              <p>🏁 Level: {level}</p>
            </div>

            <p className="text-success fw-bold">{message}</p>
            <p className="text-warning fst-italic">{quote}</p>

            {gameOver ? (
              <>
                <h3 className="text-danger">
                  Game Over! 🎮 Final Score: {score + cheeseScore}
                </h3>
                <button className="btn btn-primary mt-3" onClick={restartGame}>
                  🔄 Restart Game
                </button>
              </>
            ) : (
              <>
                <div
                  className="mouse"
                  style={{
                    top: position.top,
                    left: position.left,
                    backgroundImage: `url(${avatars[selectedAvatarIndex].src})`,
                  }}
                  onClick={handleMouseClick}
                />
                <div
                  className="cheese"
                  style={{
                    top: cheesePos.top,
                    left: cheesePos.left,
                    backgroundImage: `url(${cheeseImg})`,
                  }}
                  onClick={handleCheeseClick}
                />
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default MouseGame;
