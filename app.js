const express = require("express");
const app = express();
app.use(express.json());
const { open } = require("sqlite");
const sqlite3 = require("sqlite3");
const path = require("path");

let db = null;

const dbPath = path.join(__dirname, "cricketTeam_copy.db");
const initializeDBandServer = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(3000, () => {
      console.log("The server is stared at http://localhost:3000/");
    });
  } catch (e) {
    console.log(`error message ${e.message}`);
    process.exit(1);
  }
};

initializeDBandServer();
//// API 1 GET///

app.get("/players/", async (req, res) => {
  const playersQuery = `SELECT * FROM cricket_team;`;

  const playersArray = await db.all(playersQuery);
  res.send(playersArray);
});

/// API 2 POST ///

app.post("/players/", async (req, res) => {
  const playerDetails = req.body;
  const { playerName, jerseyNumber, role } = playerDetails;

  const addPlayer = `INSERT INTO cricket_team (player_name, jersey_number, role)
  VALUES (
        '${playerName}',
 ${jerseyNumber},
  '${role}'
  )`;
  const result = await db.run(addPlayer);
  const playerId = result.lastID;
  res.send({ playerId: playerId });
});

/// APi 3 GET indivisual Plyer ////

app.get("/players/:playerId/", async (req, res) => {
  const { playerId } = req.params;
  const gettingPlayer = ` SELECT * FROM cricket_team WHERE player_id = ${playerId};`;
  const result = await db.get(gettingPlayer);
  res.send(result);
});

/// API 4 PUT ///

app.put("/players/:playerId/", async (req, res) => {
  const { playerId } = req.params;
  const playerDetails = req.body;
  const { playerName, jerseyNumber, role } = playerDetails;
  const updatePlayer = `UPDATE cricket_team SET 
  player_name = '${playerName}',
  jersey_number = ${jerseyNumber},
  role = '${role}'
  WHERE player_id = ${playerId};
  `;

  await db.run(updatePlayer);
  res.send("playerUpdatedSuccessfully");
});

/// API 5 Delete ///

app.delete("/players/:playerId/", async (req, res) => {
  const { playerId } = req.params;
  const deleteQuery = `DELETE FROM cricket_team WHERE player_id = ${playerId}`;
  await db.run(deleteQuery);
  res.send("player is removed from DB");
});
