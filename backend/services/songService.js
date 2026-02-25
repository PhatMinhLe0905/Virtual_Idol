// services/songService.js
import Song from "../models/Song.js";

export const getSongListForGPT = async () => {
  const songs = await Song.find({}, "title artist genres").limit(100);

  return songs.map((s) => ({
    title: s.title,
    artist: s.artist,
    genres: s.genres,
  }));
};
