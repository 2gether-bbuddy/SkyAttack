import { StyleSheet, Text, View } from "react-native";

export default function HUD({
  players,
  p1Name,
  p2Name,
  p1Lives,
  p2Lives,
  p1Score,
  p2Score,
  p1Eliminated,
  p2Eliminated,
  level,
  enemiesKilledP1,
  enemiesKilledP2,
  ENEMIES_PER_LEVEL,
}) {
  return (
    <>
      {/* BARRA SUPERIOR */}
      <View style={styles.topHUD}>
        {players === 1 ? (
          // Modo solitario: centrado y con todos los datos
          <View style={styles.soloInfo}>
            <Text style={[styles.hudText, { color: p1Eliminated ? "#FF4444" : "#00FFFF" }]}>
              {p1Name || "J1"}
            </Text>
            <Text style={[styles.livesText, p1Eliminated && { color: "#FF4444" }]}>
              ❤️ {p1Lives}
            </Text>
            <Text style={styles.scoreText}>{p1Score} pts</Text>
            <View style={styles.levelBox}>
              <Text style={styles.levelBoxText}>NIV {level}</Text>
            </View>
            <Text style={styles.levelText}>
              {enemiesKilledP1}/{ENEMIES_PER_LEVEL}
            </Text>
          </View>
        ) : (
          // Modo multijugador (dos columnas)
          <>
            <View style={styles.playerInfo}>
              <Text style={[styles.hudText, { color: p1Eliminated ? "#FF4444" : "#00FFFF" }]}>
                {p1Name || "J1"}
              </Text>
              <Text style={[styles.livesText, p1Eliminated && { color: "#FF4444" }]}>
                ❤️ {p1Lives}
              </Text>
              <Text style={styles.scoreText}>{p1Score} pts</Text>
              <Text style={styles.levelText}>
                {enemiesKilledP1}/{ENEMIES_PER_LEVEL}
              </Text>
            </View>

            <View style={styles.levelBox}>
              <Text style={styles.levelBoxText}>NIV {level}</Text>
            </View>

            <View style={styles.playerInfo}>
              <Text style={[styles.hudText, { color: p2Eliminated ? "#FF4444" : "#FF69B4" }]}>
                {p2Name || "J2"}
              </Text>
              <Text style={[styles.livesText, p2Eliminated && { color: "#FF4444" }]}>
                ❤️ {p2Lives}
              </Text>
              <Text style={styles.scoreText}>{p2Score} pts</Text>
              <Text style={styles.levelText}>
                {enemiesKilledP2}/{ENEMIES_PER_LEVEL}
              </Text>
            </View>
          </>
        )}
      </View>

      {/* BARRA INFERIOR */}
      <View style={styles.bottomHUD}>
        <Text style={[styles.hudText, {color: "white"}]}>
          {players === 2
            ? "↑↓/W S  |  ESP/2"
            : "↑ ↓ mover | ESP disparar"}
        </Text>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  topHUD: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: "#111",
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    borderBottomWidth: 2,
    borderBottomColor: "cyan",
    zIndex: 100,
    paddingHorizontal: 10,
  },
  soloInfo: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-evenly",
    width: "100%",
  },
  playerInfo: {
    alignItems: "center",
    minWidth: 100,
  },
  hudText: {
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: -0.5,
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
    marginBottom: 2,
  },
  livesText: {
    color: "white",
    fontSize: 11,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  scoreText: {
    color: "#FFD700",
    fontSize: 10,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  levelText: {
    color: "#AAA",
    fontSize: 9,
    fontWeight: "bold",
    textShadowColor: "#000",
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 0,
  },
  levelBox: {
    backgroundColor: "#FFD700",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: "#FFA500",
    justifyContent: "center",
    alignItems: "center",
  },
  levelBoxText: {
    color: "#1D3557",
    fontSize: 11,
    fontWeight: "900",
    textShadowColor: "#000",
    textShadowOffset: { width: 0.5, height: 0.5 },
    textShadowRadius: 0,
  },
  bottomHUD: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    height: 70,
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
    borderTopWidth: 2,
    borderTopColor: "cyan",
    zIndex: 100,
  },
});