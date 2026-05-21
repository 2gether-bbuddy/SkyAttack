// src/components/Player.js
import React from "react";
import { Image, StyleSheet, View } from "react-native";

/*
  Props:
    - playerId: 1 o 2 (default 1)
    - lives: número de vidas para elegir sprite
    - width, height: opcionales
  Este componente no aplica position absolute por sí mismo:
  el padre (GameScreen) controla left/top/transform.
*/
export default function Player({ playerId = 1, lives = 3, width = 120, height = 120, scale = 1, }) {
  // sprites por estado de vidas (puedes cambiar rutas si tienes sprites distintos por jugador)
  const baseSprite =
    lives === 3
      ? require("../../assets/Nave.png")
      : lives === 2
      ? require("../../assets/Nave_Diseño_1.png")
      : lives === 1
      ? require("../../assets/Nave_Diseño_2.png")
      : require("../../assets/Explosión.png");

  // Si tienes sprite distinto para J2, reemplaza la siguiente línea:
  const sprite = playerId === 1 ? baseSprite : baseSprite; // cambiar si tienes otro archivo

  // Orientación: J1 apunta a la derecha (rotate 90), J2 apunta a la izquierda (rotate -90)
  const transform = [
    {scale},
    {rotate: playerId === 1 ? "90deg" : "-90deg"},
  ];

  return (
    <View style={[styles.root, { width, height }]}>
      <Image source={sprite} style={[styles.player, { width, height, transform }]} />
      {/* etiqueta opcional para debug visual */}
      {/* <Text style={styles.tag}>J{playerId}</Text> */}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { justifyContent: "center", alignItems: "center" },
  player: { resizeMode: "contain" },
  tag: { position: "absolute", top: -18, color: "#FFF", fontWeight: "700", backgroundColor: "rgba(0,0,0,0.4)", paddingHorizontal: 6, borderRadius: 6 },
});
