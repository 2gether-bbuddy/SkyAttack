import React from "react";
import { View, Animated, Dimensions, StyleSheet, Image } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width, height } = Dimensions.get("window");

const solImg = require("../../assets/sol.png");
const lunaImg = require("../../assets/luna.png");
const nubesImg = require("../../assets/nubes.png");

export default function Background({
  sunScale,
  screen,
  children,
  cloud1Left,
  cloud2Left,
  cloud3Left,
  cloud4Left,
}) {
  const isGame = screen === "game";
  console.log("BACKGROUND render | screen:", screen, "| isGame:", isGame); // depuración

  // Si la imagen de la luna falla, podemos poner un View de respaldo
  // pero aquí confiamos en que existe.

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#1A0B2E", "#4A1A5B", "#C84B31", "#F4A261"]}
        style={styles.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
      />

      {/* Sol o Luna */}
      <Animated.Image
        source={isGame ? lunaImg : solImg}
        style={[
          isGame ? styles.luna : styles.sol,
          { transform: [{ scale: sunScale }] },
        ]}
        resizeMode="contain"
      />

      {/* Nubes */}
      {[cloud1Left, cloud2Left, cloud3Left, cloud4Left].map(
        (leftAnim, index) => (
          <Animated.Image
            key={index}
            source={nubesImg}
            style={[
              styles.cloud,
              {
                left: leftAnim,
                top: [90, 240, 450, 650][index],
                transform: [{ scale: [1.8, 1.4, 2, 1.5][index] }],
              },
            ]}
            resizeMode="contain"
          />
        )
      )}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: "100%", height: "100%" },
  gradient: { position: "absolute", left: 0, right: 0, top: 0, bottom: 0 },
  sol: {
    position: "absolute", top: 30, right: 40,
    width: 220, height: 220, zIndex: 1,
  },
  luna: {
    position: "absolute", top: 50, right: 60,
    width: 140, height: 140, zIndex: 1,
  },
  cloud: {
    position: "absolute",
    width: 220, height: 110, opacity: 0.9,
  },
});