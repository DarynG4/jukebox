import express from "express";
const router = express.Router();
export default router;

import {
  createPlaylist,
  getPlaylists,
  getPlaylistById,
  getTracksByPlaylistId,
} from "#db/queries/playlists";
import { getTrackById } from "#db/queries/tracks";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";
import handleDatabaseErrors from "#utils/handleDatabaseErrors";

router.get("/", async (req, res) => {
  try {
    const playlists = await getPlaylists();
    res.send(playlists);
  } catch (err) {
    // handle unexpected database errors
    handleDatabaseErrors(err, res);
  }
});

router.post("/", async (req, res) => {
  try {
    if (!req.body) return res.status(400).send("Request body is required.");
    const { name, description } = req.body;
    if (!name || !description) {
      return res.status(400).send("All fields are required.");
    }
    const createdPlaylist = await createPlaylist({ name, description });
    res.status(201).send(createdPlaylist);
  } catch (err) {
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
    const playlist = await getPlaylistById(id);
    if (!playlist) {
      return res.status(404).send("Playlist not found.");
    }

    res.send(playlist);
  } catch (err) {
    handleDatabaseErrors(err, res);
  }
});

router.get("/:id/tracks", async (req, res) => {
  const id = +req.params.id;
  if (isNaN(id)) {
    return res.status(400).send("ID must be a number.");
  }
  try {
    const playlist = await getPlaylistById(id);
    if (!playlist) {
      return res.status(404).send("Playlist not found.");
    }
    const tracks = await getTracksByPlaylistId(id);
    res.send(tracks);
  } catch (err) {
    handleDatabaseErrors(err, res);
  }
});

router.post("/:id/tracks", async (req, res) => {
  const id = +req.params.id;
  if (isNaN(id)) {
    return res.status(400).send("ID must be a number.");
  }
  try {
    const playlist = await getPlaylistById(id);
    if (!playlist) return res.status(404).send("Playlist not found.");
    if (!req.body) return res.status(400).send("Request body is required.");

    const { trackId } = req.body;
    if (!trackId) return res.status(400).send("trackId is required.");
    if (isNaN(+trackId)) {
      return res.status(400).send("trackId must be a number.");
    }

    const track = await getTrackById(+trackId);
    // +trackId because it wasn't actually converted into a number like id
    if (!track) return res.status(400).send("Track not found.");

    const createdPlaylistTrack = await createPlaylistTrack({
      playlist_id: id,
      track_id: +trackId,
    });
    res.status(201).send(createdPlaylistTrack);
  } catch (err) {
    // intercept the duplicate error before handleDatabaseErrors processes it so that all test can pass
    if (err.code === "23505") {
      return res.status(400).send("Track is already in this playlist.");
    }
    handleDatabaseErrors(err, res);
  }
});
