export const saveScore = async (playerName, score, gameMode) => {
    try {
        const response = await fetch(
            "http://localhost/skyattack_api/save_score.php",
        {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
            player_name: playerName,
            score: score,
            game_mode: gameMode,
            }),
        }
    );

    const data = await response.json();

    console.log(data);
    } catch (error) {
      
        console.log("Error:", error);
    }
};

export const getScores = async (mode) => {
  try {

    const response = await fetch(
    `http://localhost/skyattack_api/get_score.php?mode=${mode}`
    );

    const data = await response.json();

    console.log(data);

    return data.scores;

  } catch (error) {

    console.log("Error:", error);
    return [];
  }
};