import { Song } from "./Song";

export interface MusicLayoutContext {
  songs: Song[];
  onPlaySong: (song: Song) => void;
}
