import React from "react";
import {
  StyleSheet,
  View
} from "react-native";

export default function Bullet({ bullet }) {

  return (
    <View
      style={[
        styles.bullet,
        {
          left: bullet.x,
          top: bullet.y
        }
      ]}
    />
  );
}

const styles = StyleSheet.create({

  bullet: {
    position: "absolute",
    width: 20,
    height: 6,
    backgroundColor: "cyan",
    borderRadius: 10
  }

});