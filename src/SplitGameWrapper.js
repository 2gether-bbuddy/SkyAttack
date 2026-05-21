// src/SplitGameWrapper.js
import { useEffect, useRef, useState } from "react";
import { Animated, Dimensions, StyleSheet, View } from "react-native";

import Bullet from "./components/Bullet";
import Enemy from "./components/Enemy";
import HUD from "./components/HUD";
import Player from "./components/Player";

const { width, height } = Dimensions.get("window");
const TOP_HUD = 70;
const BOTTOM_HUD = 70;
const MAX_LEVEL = 4;
const ENEMIES_PER_LEVEL = 15;

// Ajusta offsets base de jugadores dentro del mundo (coordenadas del mundo)
const P1_BASE_X = 80;
const P2_BASE_X = 40;

export default function SplitGameWrapper({ player1, player2, onBackToMenu }) {
  // --- Estado del mundo (compartido por ambas cámaras) ---
  const [player1Y, setPlayer1Y] = useState(height / 2);
  const [player2Y, setPlayer2Y] = useState(height / 2);

  const [bulletsP1, setBulletsP1] = useState([]);
  const [bulletsP2, setBulletsP2] = useState([]);

  const [livesP1, setLivesP1] = useState(3);
  const [livesP2, setLivesP2] = useState(3);

  const [enemiesP1, setEnemiesP1] = useState([]);
  const [enemiesP2, setEnemiesP2] = useState([]);
  const [scoreP1, setScoreP1] = useState(0);
  const [scoreP2, setScoreP2] = useState(0);
  const [level, setLevel] = useState(1);
  const [enemiesKilled, setEnemiesKilled] = useState(0);

  const [paused, setPaused] = useState(false);
  const [gameOver, setGameOver] = useState(false);

  // Animación de entrada para jugador 1 (opcional)
  const player1AnimX = useRef(new Animated.Value(-200)).current;
  const player1AnimXRef = useRef(-200);
  useEffect(() => {
    const id = player1AnimX.addListener(({ value }) => (player1AnimXRef.current = value));
    return () => player1AnimX.removeListener(id);
  }, [player1AnimX]);

  useEffect(() => {
    player1AnimX.setValue(-200);
    Animated.timing(player1AnimX, { toValue: 0, duration: 800, useNativeDriver: true }).start();
  }, []);

  // Input keys
  const keys = useRef({});

  // Spawn / dificultad
  const exponencialTime = (lambda) => -Math.log(1 - Math.random()) / lambda;
  const getLambda = () => [0.8, 1.2, 1.6, 2.0][level - 1] || 0.8;
  const getEnemySpeed = () => [5, 6, 7, 8][level - 1] || 5;

  // Spawn enemigo
  const spawnEnemyP1 = () => {
    const enemy = { 
      id: Date.now() + Math.random(), 
      x: width / 2, 
      y: Math.random() * (height - 250) + 80, 
      lives: 3 
    };
    setEnemiesP1((prev) => [...prev, enemy]);
  };

  const spawnEnemyP2 = () => {
    const enemy = { 
      id: Date.now() + Math.random(), 
      x: width / 2 + 100, 
      y: Math.random() * (height - 250) + 80, 
      lives: 3 
    };
    setEnemiesP2((prev) => [...prev, enemy]);
  };

  const saveScore = async (player1AnimXRef, score) => {
    try {
      const response = await fetch("https://localhost/skyattack_api/save_score.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          nametag: nametag,
          score: score,
          level: level,
        }),
      });

      const data = await response.json();
      console.log(data);

    } catch (error) {
      console.log("Error guardando score:", error);
    }
  };

  // Generador de enemigos (usa lambda por nivel)
  useEffect(() => {
    if (gameOver || paused) return; 

    const interval1 = setInterval(() => {
      spawnEnemyP1();
    }, 1200);

    const interval2 = setInterval(() => {
      spawnEnemyP2();
    }, 1200);

    return () => {
      clearInterval(interval1);
      clearInterval(interval2);
    };
  }, [gameOver, paused]);

  // Teclado: J1 = flechas + espacio, J2 = W/S + F
  useEffect(() => {
    const onKeyDown = (e) => {

      e.preventDefault();
      
      keys.current[e.key] = true;
      if (e.key === " " && !e.repeat) shootP1();
      if ((e.key === "f" || e.key === "F") && !e.repeat) shootP2();
      if (e.key === "Escape") {
        setPaused((p) => !p);
      }
    };
    const onKeyUp = (e) => {
      keys.current[e.key] = false;
    };
    if (typeof window !== "undefined") {
      window.addEventListener("keydown", onKeyDown);
      window.addEventListener("keyup", onKeyUp);
    }
    return () => {
      if (typeof window !== "undefined") {
        window.removeEventListener("keydown", onKeyDown);
        window.removeEventListener("keyup", onKeyUp);
      }
    };
  }, []);

  // Disparos
  const shootP1 = () => {
    if (gameOver || paused) return;
    const baseX = P1_BASE_X + 55 + player1AnimXRef.current;
    const bulletY = player1Y + 50;
    const bullet = { id: Date.now() + Math.random(), x: baseX, y: bulletY, player: 1 };
    setBulletsP1((p) => [...p, bullet]);
  };
  const shootP2 = () => {
    if (gameOver || paused) return;
    const baseX = P2_BASE_X + 55;
    const bulletY = player2Y + 50;
    const bullet = { id: Date.now() + Math.random(), x: baseX, y: bulletY, player: 2 };
    setBulletsP2((p) => [...p, bullet]);
  };

  // Reiniciar
  const restart = () => {
    setPlayer1Y(height / 2);
    setPlayer2Y(height / 2);

    setBulletsP1([]);
    setBulletsP2([]);

    setLivesP1(3);
    setLivesP2(3);

    setEnemiesP1([]);
    setEnemiesP2([]);

    setScoreP1(0);
    setScoreP2(0);

    setLevel(1);
    setEnemiesKilled(0);
    setGameOver(false);
    setPaused(false);
  };

  // Bucle principal: movimiento, balas, enemigos, colisiones
  useEffect(() => {
    const interval = setInterval(() => {
      if (gameOver || paused) return;

      // Movimiento vertical por jugador
      setPlayer1Y((prev) => {
        let ny = prev;
        if (keys.current["ArrowUp"]) ny -= 8;
        if (keys.current["ArrowDown"]) ny += 8;
        return Math.max(TOP_HUD, Math.min(height - BOTTOM_HUD - 120, ny));
      });
      setPlayer2Y((prev) => {
        let ny = prev;
        if (keys.current["w"] || keys.current["W"]) ny -= 8;
        if (keys.current["s"] || keys.current["S"]) ny += 8;
        return Math.max(TOP_HUD, Math.min(height - BOTTOM_HUD - 120, ny));
      });

      // Mover balas
      setBulletsP1((prev) => prev.map((b) => ({ ...b, x: b.x + 20 })).filter((b) => b.x < width + 1000));
      setBulletsP2((prev) => prev.map((b) => ({ ...b, x: b.x + 20 })).filter((b) => b.x < width +1000));

      // Mover enemigos y detectar colisiones

      const updateEnemies = (
        enemies,
        setEnemies,
        bullets,
        setBullets,
        setScore,
        playerX,
        playerY,
        setLives
      ) => {
        setEnemies((prevEnemies) => 
          prevEnemies
            .map((en) => ({ ...en, x: en.x - getEnemySpeed() }))
            .filter((enemy) => {
              const eL = enemy.x + 15;
              const eR = enemy.x + 75;
              const eT = enemy.y + 15;
              const eB = enemy.y + 70;

              setBullets((prevBullets) =>
                prevBullets.filter((bullet) => {
                  const hit =
                    bullet.x + 20 > eL &&
                    bullet.x < eR && 
                    bullet.y + 6 > eT &&
                    bullet.y < eB;
                  if (hit){
                    enemy.lives--;

                    if(enemy.lives <= 0 && !enemy.exploding) {
                      enemy.exploding = true;
                      enemy.explosionTime = Date.now();

                      setScore((s) => s + 100);
                    }
                    return false;
                  }
                  return true;
                })
              );

              if (enemy.exploding) {
                return Date.now() - enemy.explosionTime < 200;
              }

              const pL = playerX + 55;
              const pR = pL + 60;
              const pT = playerY + 25;
              const pB = playerY + 80;

              const collision = 
                pR > eL &&
                pL < eR &&
                pB > eT &&
                pT < eB;

              if (collision) {
                setLives((prev) => {
                  if (prev > 1) return prev - 1;

                  setGameOver(true);
                  return 0;
                });

                return false;
              }

              return enemy.x > -100;
            })
        );
      };
      
      updateEnemies(
        enemiesP1,
        setEnemiesP1,
        bulletsP1,
        setBulletsP1,
        setScoreP1,
        P1_BASE_X,
        player1Y,
        setLivesP1
      );

      updateEnemies(
        enemiesP2,
        setEnemiesP2,
        bulletsP2,
        setBulletsP2,
        setScoreP2,
        80,
        player2Y,
        setLivesP2
      );
    }, 16);

    return () => clearInterval(interval);
  }, [player1Y, player2Y, gameOver, paused, level]);

  // --- Render helper: pinta la escena restando cameraOffset ---
  const GameViewport = ({ player, enemies, bullets, score, }) => {
    // helper para aplicar offset a left/top

    return (
      <View style={styles.viewportInner}>
        {/* HUD local (usa vidas locales) */}
        <HUD lives={player === 1 ? livesP1 : livesP2} />

        {/* Score (se muestra en la esquina del viewport) */}
        <View style={[styles.scoreBadge, { right: 20 }]}>
          <Animated.Text style={styles.scoreText}>
            Nivel {level} | {score} pts | {enemiesKilled}/{ENEMIES_PER_LEVEL}
          </Animated.Text>
        </View>

        {player === 1 && (
          <Animated.View style={{
            position: "absolute",
            left: P1_BASE_X,
            top: player1Y,
            transform: [{ translateX: player1AnimX }],
            zIndex: 50,
          }}
          >
            <Player playerId={1} lives={livesP1} />
          </Animated.View>
        )}

        {player === 2 && (
          <View style={{
            position: "absolute",
            left: 80,
            top: player2Y,
            zIndex: 50,
            }}
          >
            <Player playerId={2} lives={livesP2} />
          </View>
        )}

        {bullets.map((b) => (
          <Bullet key={b.id} bullet={b} />
        ))}

        {/* Enemigos */}
        {enemies.map(enemy => (
          <Enemy key={enemy.id} enemy={enemy} />
        ))}

        {/* Pausa / GameOver overlays se pueden renderizar aquí si quieres */}
      </View>
    );
  };

  // --- Cámaras: left (x=0) y right (x = width/2) ---
  return (
    <View style={styles.container}>
      {/* Left viewport (J1) */}
      <View style={styles.leftViewport}>
        <GameViewport 
          player={1}
          enemies={enemiesP1} 
          bullets={bulletsP1}
          score={scoreP1}
        />
      </View>

      <View style={styles.divider}/>

      {/* Right viewport (J2) */}
      <View style={styles.rightViewport}>
        <GameViewport 
          player={2} 
          enemies={enemiesP2}
          bullets={bulletsP2}
          score={scoreP2}
        />
      </View>

      {/* Pausa / GameOver global */}
      {paused && !gameOver && (
        <View style={styles.overlay}>
          <View style={styles.pauseCard}>
            <Animated.Text style={styles.pauseTitle}>PAUSA</Animated.Text>
            <Animated.Text style={styles.button} onPress={() => setPaused(false)}>
              REANUDAR
            </Animated.Text>
          </View>
        </View>
      )}

      {gameOver && (
        <View style={styles.overlay}>
          <View style={styles.gameOverCard}>
            <Animated.Text style={styles.gameOverTitle}>GAME OVER</Animated.Text>
            <Animated.Text style={styles.finalScore}>Nivel: {level} — P1: {scoreP1} | P2: {scoreP2}</Animated.Text>
            <Animated.Text style={styles.button} onPress={restart}>
              REINICIAR
            </Animated.Text>
            <Animated.Text style={[styles.button, { marginTop: 8 }]} onPress={onBackToMenu}>
              MENÚ
            </Animated.Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    flexDirection: "row",
  },

  leftViewport: {
    width: "50%",
    overflow: "hidden",
  },

  rightViewport: {
    width: "50%",
    overflow: "hidden",
  },

  divider: {
    width: 4,
    backgroundColor: "white",
    zIndex: 200,
  },

  viewport: { width: width / 2, height, overflow: "hidden", backgroundColor: "transparent" },
  viewportInner: { flex: 1, width: width, height, backgroundColor: "transparent" },
  scoreBadge: {
    position: "absolute",
    top: TOP_HUD - 40,
    backgroundColor: "rgba(0,0,0,0.65)",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#FFD54A",
    zIndex: 200,
  },
  scoreText: { color: "#FFD54A", fontSize: 16, fontWeight: "bold" },
  overlay: { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, justifyContent: "center", alignItems: "center", zIndex: 500 },
  pauseCard: { backgroundColor: "#1D3557", padding: 20, borderRadius: 12, borderWidth: 2, borderColor: "#FFD54A" },
  pauseTitle: { color: "#FFD54A", fontSize: 28, fontWeight: "900" },
  gameOverCard: { backgroundColor: "rgba(0,0,0,0.85)", padding: 24, borderRadius: 12, alignItems: "center" },
  gameOverTitle: { color: "#FFF", fontSize: 36, fontWeight: "900" },
  finalScore: { color: "#FFD54A", fontSize: 20, marginTop: 12 },
  button: { color: "#FFF", marginTop: 12, backgroundColor: "#FFD54A", paddingHorizontal: 18, paddingVertical: 8, borderRadius: 8 },
});
