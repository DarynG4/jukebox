import express from "express";
const router = express.Router();
export default router;

import { getTracks, getTrackById } from "#db/queries/tracks";
import handleDatabaseErrors from "#utils/handleDatabaseErrors";

router.get("/", async (req, res) => {
  try {
    const tracks = await getTracks();
    res.send(tracks);
  } catch (err) {
    // handle unexpected database errors
    handleDatabaseErrors(err, res);
  }
});

router.get("/:id", async (req, res) => {
  //validate id is a number
  const id = +req.params.id;
  if (isNaN(id)) {
    //happens outside try/catch because it's input validation. try/catch is only for database errors
    return res.status(400).send("ID must be a number.");
  }

  try {
    const track = await getTrackById(id);
    if (!track) {
      return res.status(404).send("Track not found.");
    }

    res.send(track);
  } catch (err) {
    handleDatabaseErrors(err, res);
  }
});
