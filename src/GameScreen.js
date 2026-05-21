// src/GameScreen.js
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { saveScore } from "./services/api";

import Bullet from "./components/Bullet";
import Enemy from "./components/Enemy";
import HUD from "./components/HUD";
import Player from "./components/Player";

const { width, height } = Dimensions.get("window");
const TOP_HUD = 70;
const BOTTOM_HUD = 70;
const MAX_LEVEL = 4;
const ENEMIES_PER_LEVEL = 15;

const P1_BASE_X = 80;
const P2_BASE_X = 80;

export default function GameScreen({ players, player1, player2, onBackToMenu, onShowLeaderboard }) {
  const [restartKey, setRestartKey] = useState(0);
  const forceRestart = () => setRestartKey(prev => prev + 1);

  return (
    <Game
      key={restartKey}
      {...{ players, player1, player2, onBackToMenu, forceRestart, onShowLeaderboard }}
    />
  );
}

const PLAYER_SIZE_SOLO = 120;
const PLAYER_SIZE_MULTI = 85;

function Game({ players, player1, player2, onBackToMenu, forceRestart, onShowLeaderboard }) {
  const isSolo = players === 1;
  const playerSize = isSolo ? PLAYER_SIZE_SOLO : PLAYER_SIZE_MULTI;
  const playerScale = playerSize / PLAYER_SIZE_SOLO;
  const p1MinY = TOP_HUD;
  const p1MaxY = isSolo ? height - BOTTOM_HUD - playerSize : height / 2 - playerSize;
  const p2MinY = height / 2 + 10;
  const p2MaxY = height - BOTTOM_HUD - 120;

  const [level, setLevel] = useState(1);
  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [scoresSaved, setScoresSaved] = useState(false);

  const [p1Y, setP1Y] = useState(isSolo ? height / 2 : height * 0.35);
  const [p1Lives, setP1Lives] = useState(3);
  const [p1Bullets, setP1Bullets] = useState([]);
  const [p1Score, setP1Score] = useState(0);
  const [p1Eliminated, setP1Eliminated] = useState(false);
  const [enemiesP1, setEnemiesP1] = useState([]);
  const [enemiesKilledP1, setEnemiesKilledP1] = useState(0);

  const [p2Y, setP2Y] = useState(isSolo ? height / 2 : height * 0.65);
  const [p2Lives, setP2Lives] = useState(3);
  const [p2Bullets, setP2Bullets] = useState([]);
  const [p2Score, setP2Score] = useState(0);
  const [p2Eliminated, setP2Eliminated] = useState(false);
  const [enemiesP2, setEnemiesP2] = useState([]);
  const [enemiesKilledP2, setEnemiesKilledP2] = useState(0);

  const player1AnimX = useRef(new Animated.Value(-200)).current;
  const player1AnimXRef = useRef(-200);

  useEffect(() => {
    const listener = player1AnimX.addListener(({ value }) => {
      player1AnimXRef.current = value;
    });
    if (!gameOver && !paused && !p1Eliminated) {
      player1AnimX.setValue(-200);
      Animated.timing(player1AnimX, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start();
    }
    return () => player1AnimX.removeListener(listener);
  }, []);

  const keys = useRef({});

  const shootP1 = () => {
    if (gameOver || paused || p1Eliminated) return;
    const bulletX = P1_BASE_X + playerSize * 0.45 + player1AnimXRef.current;
    const bulletY = p1Y + playerSize * 0.42;
    setP1Bullets(prev => [...prev, { id: Date.now() + Math.random(), x: bulletX, y: bulletY, player: 1 }]);
  };
  const shootP2 = () => {
    if (gameOver || paused || p2Eliminated || players !== 2) return;
    const bulletX = P2_BASE_X + playerSize * 0.45;
    const bulletY = p2Y + playerSize * 0.42;
    setP2Bullets(prev => [...prev, { id: Date.now() + Math.random(), x: bulletX, y: bulletY, player: 2 }]);
  };

  // ✅ Enemigo con escala reducida en multijugador
  const spawnEnemy = (minY, maxY, setEnemiesFunc) => {
    const enemy = {
      id: Date.now() + Math.random(),
      x: width + 100,
      y: Math.random() * (maxY - minY) + minY,
      lives: 3,
      scale: playerScale,
    };
    setEnemiesFunc(prev => [...prev, enemy]);
  };

  const exponencialTime = (lambda) => -Math.log(1 - Math.random()) / lambda;
  const getLambda = () => {
    const base = [0.8, 1.2, 1.6, 2.0][level - 1] || 0.8;
    return playerScale;
  };
  const getEnemySpeed = () => {
    const base = [-5, -6, -7, -8][level - 1] || -5;
    return players === 2 ? base * 0.7 : base;
  };

  useEffect(() => {
    if (gameOver || paused || p1Eliminated) return;
    let timeout;
    let cancelled = false;
    const generate = () => {
      if (cancelled) return;
      spawnEnemy(p1MinY, p1MaxY, setEnemiesP1);
      timeout = setTimeout(generate, exponencialTime(getLambda()) * 1000);
    };
    generate();
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [gameOver, paused, p1Eliminated, level, players]);

  useEffect(() => {
    if (isSolo || gameOver || paused || p2Eliminated) return;
    let timeout;
    let cancelled = false;
    const generate = () => {
      if (cancelled) return;
      spawnEnemy(p2MinY, p2MaxY, setEnemiesP2);
      timeout = setTimeout(generate, exponencialTime(getLambda()) * 1000);
    };
    generate();
    return () => { cancelled = true; clearTimeout(timeout); };
  }, [gameOver, paused, p2Eliminated, level, players, isSolo]);

  useEffect(() => {
    const keyDown = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        if (!gameOver) setPaused(p => !p);
        return;
      }
      if (gameOver || paused) return;
      keys.current[event.key] = true;
      if (event.key === " " && !event.repeat) shootP1();
      if (event.key === "2" && !event.repeat && !isSolo) shootP2();
    };
    const keyUp = (event) => (keys.current[event.key] = false);
    window.addEventListener("keydown", keyDown);
    window.addEventListener("keyup", keyUp);
    return () => {
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
    };
  }, [gameOver, paused, p1Eliminated, p2Eliminated, p1Y, p2Y, players]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver || paused) return;

      if (!p1Eliminated) {
        setP1Y(prev => {
          let newY = prev;
          if (keys.current["ArrowUp"]) newY -= 8;
          if (keys.current["ArrowDown"]) newY += 8;
          return Math.max(p1MinY, Math.min(p1MaxY, newY));
        });
      }
      if (!isSolo && !p2Eliminated) {
        setP2Y(prev => {
          let newY = prev;
          if (keys.current["w"] || keys.current["W"]) newY -= 8;
          if (keys.current["s"] || keys.current["S"]) newY += 8;
          return Math.max(p2MinY, Math.min(p2MaxY, newY));
        });
      }

      if (!p1Eliminated) {
        setP1Bullets(prev => prev.map(b => ({ ...b, x: b.x + 20 })).filter(b => b.x < width + 1000));
      } else setP1Bullets([]);
      if (!isSolo) {
        if (!p2Eliminated) {
          setP2Bullets(prev => prev.map(b => ({ ...b, x: b.x + 20 })).filter(b => b.x < width + 1000));
        } else setP2Bullets([]);
      }

      // ✅ Colisiones con hitbox escalada
      setEnemiesP1(prev =>
        prev.map(enemy => { enemy.x += getEnemySpeed(); return enemy; })
          .filter(enemy => {
            const scale = enemy.scale ?? 1;
            const eL = enemy.x + 15 * scale;
            const eR = enemy.x + 75 * scale;
            const eT = enemy.y + 15 * scale;
            const eB = enemy.y + 70 * scale;
            setP1Bullets(prevBullets =>
              prevBullets.filter(bullet => {
                const hit = bullet.x + 20 > eL && bullet.x < eR && bullet.y + 6 > eT && bullet.y < eB;
                if (hit) {
                  enemy.lives--;
                  if (enemy.lives <= 0 && !enemy.exploding) {
                    enemy.exploding = true;
                    enemy.explosionTime = Date.now();
                    setP1Score(s => s + 100);
                    setEnemiesKilledP1(k => {
                      const nk = k + 1;
                      if (nk >= ENEMIES_PER_LEVEL && level < MAX_LEVEL) {
                        setLevel(l => l + 1);
                        return 0;
                      }
                      return nk;
                    });
                  }
                  return false;
                }
                return true;
              })
            );
            if (enemy.exploding) return Date.now() - enemy.explosionTime < 200;
            if (!p1Eliminated) {
              const pL = P1_BASE_X + player1AnimXRef.current + playerSize * 0.25;
              const pR = pL + playerSize * 0.5;

              const pT = p1Y + playerSize * 0.2;
              const pB = p1Y + playerSize * 0.7;

              if (pR > eL && pL < eR && pB > eT && pT < eB) {
                setP1Lives(prev => {
                  if (prev > 1) return prev - 1;
                  setP1Eliminated(true);
                  return 0;
                });
                return false;
              }
            }
            return enemy.x > -100;
          })
      );

      if (!isSolo) {
        setEnemiesP2(prev =>
          prev.map(enemy => { enemy.x += getEnemySpeed(); return enemy; })
            .filter(enemy => {
              const scale = enemy.scale ?? 1;
              const eL = enemy.x + 15 * scale;
              const eR = enemy.x + 75 * scale;
              const eT = enemy.y + 15 * scale;
              const eB = enemy.y + 70 * scale;
              setP2Bullets(prevBullets =>
                prevBullets.filter(bullet => {
                  const hit = bullet.x + 20 > eL && bullet.x < eR && bullet.y + 6 > eT && bullet.y < eB;
                  if (hit) {
                    enemy.lives--;
                    if (enemy.lives <= 0 && !enemy.exploding) {
                      enemy.exploding = true;
                      enemy.explosionTime = Date.now();
                      setP2Score(s => s + 100);
                      setEnemiesKilledP2(k => {
                        const nk = k + 1;
                        if (nk >= ENEMIES_PER_LEVEL && level < MAX_LEVEL) {
                          setLevel(l => l + 1);
                          return 0;
                        }
                        return nk;
                      });
                    }
                    return false;
                  }
                  return true;
                })
              );
              if (enemy.exploding) return Date.now() - enemy.explosionTime < 200;
              if (!p2Eliminated) {
                const pL = P2_BASE_X + player1AnimXRef.current + playerSize * 0.25;
                const pR = pL + playerSize * 0.5;

                const pT = p2Y + playerSize * 0.2;
                const pB = p2Y + playerSize * 0.7;

                if (pR > eL && pL < eR && pB > eT && pT < eB) {
                  setP2Lives(prev => {
                    if (prev > 1) return prev - 1;
                    setP2Eliminated(true);
                    return 0;
                  });
                  return false;
                }
              }
              return enemy.x > -100;
            })
        );
      }

      if (!scoresSaved) {
        if (isSolo && p1Eliminated) {
          setScoresSaved(true);
          setGameOver(true);
          saveScore(player1, p1Score, "solo");
        } else if (!isSolo && p1Eliminated && p2Eliminated) {
          setScoresSaved(true);
          setGameOver(true);
          saveScore(player1, p1Score, "multiplayer");
          saveScore(player2, p2Score, "multiplayer");
        }
      }
    }, 16);

    return () => clearInterval(interval);
  }, [p1Y, p2Y, p1Lives, p2Lives, p1Eliminated, p2Eliminated, gameOver, paused, level, players]);

  return (
    <View style={styles.container}>
      <HUD
        players={players}
        p1Name={player1}
        p2Name={player2}
        p1Lives={p1Lives}
        p2Lives={players === 2 ? p2Lives : 0}
        p1Score={p1Score}
        p2Score={players === 2 ? p2Score : 0}
        p1Eliminated={p1Eliminated}
        p2Eliminated={players === 2 ? p2Eliminated : false}
        level={level}
        enemiesKilledP1={enemiesKilledP1}
        enemiesKilledP2={players === 2 ? enemiesKilledP2 : 0}
        ENEMIES_PER_LEVEL={ENEMIES_PER_LEVEL}
      />

      {!isSolo && <View style={styles.divider} />}

      {!p1Eliminated && (
        <Animated.View style={{ position: "absolute", left: P1_BASE_X, top: p1Y, transform: [{ translateX: player1AnimX }], zIndex: 50 }}>
          <Player x={0} y={0} lives={p1Lives} width={playerSize} height={playerSize} />
        </Animated.View>
      )}
      {!p1Eliminated && (
        <Animated.View style={{ position: "absolute", left: P1_BASE_X - 10, top: p1Y - 25, transform: [{ translateX: player1AnimX }], zIndex: 51 }}>
          <Text style={styles.playerNameTag}>{player1}</Text>
        </Animated.View>
      )}

      {!isSolo && !p2Eliminated && (
        <View style={{ position: "absolute", left: P2_BASE_X, top: p2Y, zIndex: 50 }}>
          <Player x={0} y={0} lives={p2Lives} width={playerSize} height={playerSize}/>
        </View>
      )}
      {!isSolo && !p2Eliminated && (
        <View style={{ position: "absolute", left: P2_BASE_X - 10, top: p2Y - 25, zIndex: 51 }}>
          <Text style={styles.playerNameTag}>{player2}</Text>
        </View>
      )}

      {!p1Eliminated && p1Bullets.map(b => <Bullet key={b.id} bullet={b} color="cyan" />)}
      {!isSolo && !p2Eliminated && p2Bullets.map(b => <Bullet key={b.id} bullet={b} color="magenta" />)}

      {enemiesP1.map(enemy => <Enemy key={enemy.id} enemy={enemy} />)}
      {!isSolo && enemiesP2.map(enemy => <Enemy key={enemy.id} enemy={enemy} />)}

      {!isSolo && p1Eliminated && (
        <View style={[styles.eliminatedBanner, { top: height * 0.25 }]}>
          <Text style={styles.eliminatedText}>{player1} eliminado</Text>
        </View>
      )}
      {!isSolo && p2Eliminated && (
        <View style={[styles.eliminatedBanner, { top: height * 0.75 }]}>
          <Text style={styles.eliminatedText}>{player2} eliminado</Text>
        </View>
      )}

      {paused && !gameOver && (
        <View style={styles.pauseOverlay}>
          <View style={styles.pauseCard}>
            <Text style={styles.pauseTitle}>PAUSA</Text>
            <TouchableOpacity style={styles.pauseRestartBtn} onPress={forceRestart}>
              <Text style={styles.buttonText}>REINICIAR</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.pauseMenuBtn} onPress={onBackToMenu}>
              <Text style={[styles.buttonText, { color: "#1D3557" }]}>SALIR AL MENÚ</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {gameOver && (
        <View style={styles.gameOverContainer}>
          <Text style={styles.gameOverText}>GAME OVER</Text>
          <Text style={styles.finalScoreText}>Nivel alcanzado: {level}</Text>
          <Text style={styles.finalScoreText}>
            {isSolo ? `Puntaje: ${p1Score}` : `${player1}: ${p1Score} pts — ${player2}: ${p2Score} pts`}
          </Text>
          <TouchableOpacity style={styles.gameOverButton} onPress={forceRestart}>
            <Text style={styles.buttonText}>REINICIAR</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.gameOverButton, { marginTop: 15, backgroundColor: "#FFD54A" }]} onPress={onBackToMenu}>
            <Text style={[styles.buttonText, { color: "#1D3557" }]}>MENÚ PRINCIPAL</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.gameOverButton, { marginTop: 15, backgroundColor: "#FFA500" }]}
            onPress={onShowLeaderboard}
          >
            <Text style={[styles.buttonText, { color: "#FFF" }]}>VER RANKING</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "transparent" },
  divider: {
    position: "absolute", left: 0, right: 0, top: height / 2 - 1, height: 3,
    backgroundColor: "rgba(255,255,255,0.5)", zIndex: 90,
  },
  eliminatedBanner: {
    position: "absolute", left: 0, right: 0, alignItems: "center", zIndex: 200,
  },
  eliminatedText: {
    color: "white", fontSize: 22, fontWeight: "bold",
    backgroundColor: "rgba(255,0,0,0.7)", paddingHorizontal: 20, paddingVertical: 8, borderRadius: 10,
  },
  pauseOverlay: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    backgroundColor: "rgba(0,0,0,0.75)", justifyContent: "center", alignItems: "center", zIndex: 250,
  },
  pauseCard: {
    backgroundColor: "#1D3557", borderRadius: 25, padding: 30, alignItems: "center",
    borderWidth: 3, borderColor: "#FFD54A",
  },
  pauseTitle: { color: "#FFD54A", fontSize: 48, fontWeight: "bold", marginBottom: 25 },
  pauseRestartBtn: {
    backgroundColor: "#FFFFFF", paddingVertical: 12, paddingHorizontal: 50, borderRadius: 30, marginVertical: 8,
  },
  pauseMenuBtn: {
    backgroundColor: "#FFD54A", paddingVertical: 12, paddingHorizontal: 40, borderRadius: 30, marginVertical: 8,
  },
  gameOverContainer: {
    position: "absolute", top: 0, left: 0, right: 0, bottom: 0,
    justifyContent: "center", alignItems: "center", zIndex: 200,
    backgroundColor: "rgba(0,0,0,0.8)",
  },
  gameOverText: { color: "white", fontSize: 60, fontWeight: "bold" },
  finalScoreText: { color: "#FFD54A", fontSize: 28, fontWeight: "bold", marginTop: 10, marginBottom: 20 },
  gameOverButton: {
    marginTop: 30, backgroundColor: "white", paddingVertical: 15, paddingHorizontal: 40, borderRadius: 10,
  },
  buttonText: { color: "orange", fontSize: 30, fontWeight: "bold" },
  playerNameTag: {
    color: "#FFD700",
    fontSize: 12,
    fontWeight: "900",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
    backgroundColor: "rgba(0,0,0,0.6)",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
  },
});