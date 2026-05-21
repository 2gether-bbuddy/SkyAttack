import { SafeAreaView } from "react-native";
import GameScreen from "./src/GameScreen";

export default function App() {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <GameScreen />
    </SafeAreaView>
  );
}