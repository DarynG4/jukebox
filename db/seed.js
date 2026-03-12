import db from "#db/client";
import { faker } from "@faker-js/faker";

import { createPlaylist } from "#db/queries/playlists";
import { createTrack } from "#db/queries/tracks";
import { createPlaylistTrack } from "#db/queries/playlists_tracks";

await db.connect();
await seed();
await db.end();
console.log("🌱 Database seeded.");

// Step 1: Create 20+ tracks, store them
// Step 2: Create 10+ playlists, store them
// Step 3: Create 15+ playlist_tracks using ids from steps 1 & 2

async function seed() {
  const playlists = []; //initial array to store playlist so the id is available to playlists_tracks

  for (let p = 0; p < 10; p++) {
    const playlist = await createPlaylist({
      name: faker.food.description(),
      description: faker.lorem.sentences({ min: 1, max: 10 }),
    });
    playlists.push(playlist);
  }

  const tracks = []; //initial array to store tracks so the id is available to playlists_tracks

  for (let t = 0; t < 80; t++) {
    const track = await createTrack({
      name: faker.music.songName(),
      duration_ms: faker.number.int({ min: 60000, max: 480000 }),
    });
    tracks.push(track);
  }

  const usedCombinations = new Set(); //creates an empty Set()
  //Set() creates a data structure that only stores unique values
  let count = 0;
  while (count < 40) {
    const randomPlaylist =
      playlists[Math.floor(Math.random() * playlists.length)];
    const randomTrack = tracks[Math.floor(Math.random() * tracks.length)];
    const key = `${randomPlaylist.id}-${randomTrack.id}`;
    if (!usedCombinations.has(key)) {
      //before inserting check if the combination has been used
      usedCombinations.add(key); //if combination not uses, add it and insert
      await createPlaylistTrack({
        playlist_id: randomPlaylist.id,
        track_id: randomTrack.id,
      });
      count++;
    }
  }
}
