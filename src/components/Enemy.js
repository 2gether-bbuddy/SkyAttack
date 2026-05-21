import React from "react";
import { View, Image, StyleSheet } from "react-native";

export default function Enemy({ enemy }) {
  const scale = enemy.scale ?? 1;
  let image;
  if (enemy.lives === 3) image = require("../../assets/Enemigo.png");
  else if (enemy.lives === 2) image = require("../../assets/Enemigo_Daño_1.png");
  else if (enemy.lives === 1) image = require("../../assets/Enemigo_Daño_2.png");
  else image = require("../../assets/Explosión.png");

  return (
    <View
      style={[
        styles.root,
        {
          left: enemy.x,
          top: enemy.y,
          transform: [
            { scale },               // escala (más pequeños en multijugador)
            { rotate: "-90deg" },    // ✅ apunta hacia la izquierda
          ],
        },
      ]}
    >
      <Image source={image} style={styles.sprite} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    position: "absolute",
    width: 90,
    height: 85,
    justifyContent: "center",
    alignItems: "center",
  },
  sprite: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
});