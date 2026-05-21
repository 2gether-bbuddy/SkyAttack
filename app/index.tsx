// app/screens/HomeScreen.tsx
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import GameScreen from "../src/GameScreen";
import Background from "../src/components/Background";
import Leaderboard from "../src/components/Leaderboard";

export default function HomeScreen() {
  const [screen, setScreen] = useState<string>("main");
  const [selectedOption, setSelectedOption] = useState<number>(1);
  const [players, setPlayers] = useState<number>(1);
  const [player1, setPlayer1] = useState<string>("");
  const [player2, setPlayer2] = useState<string>("");

  const enterOpacity = useRef(new Animated.Value(1)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const sunScale = useRef(new Animated.Value(1)).current;

  // ✅ Nubes: empiezan desde la derecha con valores fijos (fuera de pantalla)
  const cloud1 = useRef(new Animated.Value(2000)).current;
  const cloud2 = useRef(new Animated.Value(2400)).current;
  const cloud3 = useRef(new Animated.Value(2800)).current;
  const cloud4 = useRef(new Animated.Value(3200)).current;

  const plane1 = useRef(new Animated.Value(-300)).current;
  const plane2 = useRef(new Animated.Value(-700)).current;
  const plane3 = useRef(new Animated.Value(-1100)).current;

  const [showLeaderboard, setShowLeaderboard] = useState(false);

  // Animaciones que solo deben lanzarse UNA VEZ
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(enterOpacity, { toValue: 0.2, duration: 900, useNativeDriver: true }),
        Animated.timing(enterOpacity, { toValue: 1, duration: 900, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(sunScale, { toValue: 1.08, duration: 2500, useNativeDriver: true }),
        Animated.timing(sunScale, { toValue: 1, duration: 2500, useNativeDriver: true }),
      ])
    ).start();

    // ✅ Se pasan los valores de reinicio (el mismo punto de inicio de cada nube)
    animateCloud(cloud1, 32000, 2000);
    animateCloud(cloud2, 45000, 2400);
    animateCloud(cloud3, 28000, 2800);
    animateCloud(cloud4, 38000, 3200);

    animatePlane(plane1, 1000, 7000);
    animatePlane(plane2, 4000, 8500);
    animatePlane(plane3, 7000, 6000);
  }, []);

  // Manejo del teclado
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (screen === "game") return;

      if (screen === "main") {
        if (event.key === "Enter") changeScreen("modes");
      } else if (screen === "modes") {
        if (event.key === "ArrowUp") setSelectedOption(1);
        if (event.key === "ArrowDown") setSelectedOption(2);
        if (event.key === "Enter") {
          setPlayers(selectedOption);
          changeScreen("players");
        }
      } else if (screen === "players") {
        if (event.key === "Enter") {
          if (players === 1 && player1 !== "") changeScreen("game");
          if (players === 2 && player1 !== "" && player2 !== "") changeScreen("game");
        }
      }
    };

    window.addEventListener("keydown", handleKeyPress);
    return () => window.removeEventListener("keydown", handleKeyPress);
  }, [screen, selectedOption, player1, player2]);

  const changeScreen = (nextScreen: string) => {
    Animated.sequence([
      Animated.timing(fadeAnim, { toValue: 0, duration: 250, useNativeDriver: true }),
      Animated.timing(fadeAnim, { toValue: 1, duration: 350, useNativeDriver: true }),
    ]).start();
    setScreen(nextScreen);
  };

  // ✅ Animación de nubes: se mueven hacia la izquierda y luego se reinician a su posición inicial (resetTo)
  const animateCloud = (animation: Animated.Value, duration: number, resetTo: number) => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(animation, {
          toValue: -700,        // desaparece por la izquierda
          duration: duration,
          easing: Easing.linear,
          useNativeDriver: false,
        }),
        Animated.timing(animation, {
          toValue: resetTo,     // vuelve a aparecer por la derecha
          duration: 0,
          useNativeDriver: false,
        }),
      ])
    ).start();
  };

  const animatePlane = (animation: Animated.Value, delay: number, duration: number) => {
    Animated.loop(
      Animated.sequence([
        Animated.delay(delay),
        Animated.timing(animation, { toValue: 2000, duration, easing: Easing.linear, useNativeDriver: false }),
        Animated.timing(animation, { toValue: -400, duration: 0, useNativeDriver: false }),
      ])
    ).start();
  };

  const goBack = () => {
    if (screen === "modes") changeScreen("main");
    else if (screen === "players") changeScreen("modes");
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      <Background
        sunScale={sunScale}
        screen={screen}
        cloud1Left={cloud1}
        cloud2Left={cloud2}
        cloud3Left={cloud3}
        cloud4Left={cloud4}
      >
        {screen === "main" && (
          <View style={styles.mainMenu}>
            <Text style={styles.title}>SKYATTACK</Text>
            <View style={styles.line} />
            <Text style={styles.description}>SOBREVIVE EN LOS CIELOS</Text>
            <Animated.Text style={[styles.enterText, { opacity: enterOpacity }]}>
              PRESIONA ENTER PARA INICIAR
            </Animated.Text>
          </View>
        )}

        {screen === "modes" && (
          <View style={styles.modeContainer}>
            <TouchableOpacity style={styles.backButton} onPress={goBack}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.modeTitle}>MODOS DE JUEGO</Text>
            <View style={styles.line} />
            <View style={[styles.card, selectedOption === 1 && styles.selectedCard]}>
              <Text style={styles.cardNumber}>1</Text>
              <Text style={styles.cardTitle}>MODO SOLITARIO</Text>
              <Text style={styles.cardText}>
                Sobrevive el mayor tiempo posible mientras los aviones enemigos aumentan su velocidad.
              </Text>
            </View>
            <View style={[styles.card, selectedOption === 2 && styles.selectedCard]}>
              <Text style={styles.cardNumber}>2</Text>
              <Text style={styles.cardTitle}>MODO MULTIJUGADOR</Text>
              <Text style={styles.cardText}>
                Dos pilotos compiten por obtener la puntuación más alta evitando colisiones en el aire.
              </Text>
            </View>
            <Text style={styles.controlInfo}>↑ ↓ PARA SELECCIONAR</Text>

            <TouchableOpacity
              style={styles.leaderboardButton}
              onPress={() => setShowLeaderboard(true)}
            >
              <Text style={styles.leaderboardButtonText}>🏆</Text>
            </TouchableOpacity>
          </View>
        )}

        {screen === "players" && (
          <View style={styles.playerContainer}>
            <TouchableOpacity style={styles.backButton} onPress={goBack}>
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>
            <Text style={styles.playerTitle}>PILOTOS</Text>
            <View style={styles.line} />
            <View style={styles.inputCard}>
              <Text style={styles.inputLabel}>NOMBRE DEL PILOTO 1</Text>
              <TextInput
                style={styles.input}
                placeholder="Ingresa nombre..."
                placeholderTextColor="#D6F0FF"
                value={player1}
                onChangeText={setPlayer1}
              />
            </View>
            {players === 2 && (
              <View style={styles.inputCard}>
                <Text style={styles.inputLabel}>NOMBRE DEL PILOTO 2</Text>
                <TextInput
                  style={styles.input}
                  placeholder="Ingresa nombre..."
                  placeholderTextColor="#D6F0FF"
                  value={player2}
                  onChangeText={setPlayer2}
                />
              </View>
            )}
            <Animated.Text style={[styles.startInfo, { opacity: enterOpacity }]}>
              PRESIONA ENTER PARA CONTINUAR
            </Animated.Text>
          </View>
        )}

        {screen === "game" && (
          <View style={styles.fullscreenGame}>
            <GameScreen
              players={players}
              player1={player1}
              player2={player2}
              onBackToMenu={() => changeScreen("main")}
              onShowLeaderboard={() => setShowLeaderboard(true)}
            />
          </View>
        )}
      </Background>

      {showLeaderboard && (
        <View style={styles.leaderboardOverlay}>
          <Leaderboard onBack={() => setShowLeaderboard(false)} />
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    overflow: "hidden",
  },
  mainMenu: { flex: 1, justifyContent: "center", alignItems: "center", zIndex: 10 },

  title: {
    color: '#FFD700',
    fontSize: 92,
    fontWeight: '900',
    letterSpacing: -2,
    textShadowColor: '#FF8C00',
    textShadowOffset: { width: 4, height: 4 },
    textShadowRadius: 0,
  },
  description: {
    color: '#F1FAFF',
    fontSize: 28,
    fontWeight: '700',
    letterSpacing: -1,
    textShadowColor: '#000',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  enterText: {
    marginTop: 70,
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: '#0077B6',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  modeTitle: {
    color: '#FFFFFF',
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: '#00B4FF',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    marginTop: 20,
  },
  cardTitle: {
    color: '#FFFFFF',
    fontSize: 34,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: '#0077B6',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
    marginBottom: 10,
  },
  cardText: {
    color: '#F4FAFF',
    fontSize: 21,
    lineHeight: 30,
    fontWeight: '600',
    letterSpacing: -0.5,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  playerTitle: {
    color: '#FFFFFF',
    fontSize: 72,
    fontWeight: '900',
    letterSpacing: -1,
    textShadowColor: '#00B4FF',
    textShadowOffset: { width: 3, height: 3 },
    textShadowRadius: 0,
    marginTop: 20,
  },
  inputLabel: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
    marginBottom: 16,
  },
  startInfo: {
    marginTop: 40,
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.5,
    textShadowColor: '#0077B6',
    textShadowOffset: { width: 2, height: 2 },
    textShadowRadius: 0,
  },
  controlInfo: {
    marginTop: 30,
    color: '#FFFFFF',
    fontSize: 22,
    fontWeight: '900',
    letterSpacing: -0.5,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  backButtonText: {
    color: '#1D3557',
    fontSize: 38,
    fontWeight: '900',
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },

  line: {
    width: 450,
    height: 4,
    backgroundColor: "#FFFFFF",
    marginTop: 25,
    marginBottom: 25,
    borderRadius: 10,
    opacity: 0.8,
  },
  modeContainer: {
    alignItems: "center",
    width: "100%",
    zIndex: 20,
    paddingTop: 60,
  },
  card: {
    width: 700,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
    borderRadius: 28,
    padding: 30,
    marginVertical: 18,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
  },
  selectedCard: {
    borderColor: "#FFD54A",
    transform: [{ scale: 1.03 }],
    backgroundColor: "rgba(255,255,255,0.28)",
  },
  cardNumber: {
    color: "#FFD54A",
    fontSize: 42,
    fontWeight: "900",
    marginBottom: 10,
  },
  playerContainer: {
    alignItems: "center",
    width: "100%",
    zIndex: 20,
    paddingTop: 60,
  },
  inputCard: {
    width: 650,
    backgroundColor: "rgba(255,255,255,0.18)",
    borderWidth: 2,
    borderColor: "rgba(255,255,255,0.35)",
    borderRadius: 25,
    padding: 30,
    marginVertical: 18,
  },
  input: {
    width: "100%",
    height: 65,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#CAF0F8",
    paddingHorizontal: 20,
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  plane: { position: "absolute", fontSize: 55, color: "#FFFFFF", zIndex: 2 },
  backButton: {
    position: "absolute",
    top: 40,
    left: 30,
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: "#FFD54A",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFFFFF",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    zIndex: 50,
  },
  fullscreenGame: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 1000,
  },

  leaderboardButton: {
    position: "absolute",
    bottom: 30,
    right: 30,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#FFD700",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 3,
    borderColor: "#FFA500",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    zIndex: 60,
  },
  leaderboardButtonText: {
    fontSize: 30,
  },
  leaderboardOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 2000,
    backgroundColor: "#0D1B2A",
  },
});