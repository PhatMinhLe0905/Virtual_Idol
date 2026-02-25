// import { Heart, Play } from "lucide-react";
// import { Song } from "../types/Song";

// interface SongCardProps {
//   song: Song;
//   onPlay: (song: Song) => void;
//   onToggleFavorite: (song: Song) => void;
//   isFavorite: boolean;
// }

// const SongCard: React.FC<SongCardProps> = ({
//   song,
//   onPlay,
//   onToggleFavorite,
//   isFavorite,
// }) => {
//   return (
//     <div className="bg-white rounded-2xl shadow hover:shadow-lg transition p-4">
//       <img
//         src={song.cover}
//         alt={song.title}
//         className="rounded-xl mb-3 h-40 w-full object-cover"
//       />

//       <h3 className="font-bold">{song.title}</h3>
//       <p className="text-sm text-gray-500">{song.artist}</p>

//       <div className="flex justify-between items-center mt-3">
//         <button
//           onClick={() => onPlay(song)}
//           className="bg-black text-white px-4 py-2 rounded-full flex items-center gap-2"
//         >
//           <Play size={16} /> Play
//         </button>

//         <button onClick={() => onToggleFavorite(song)}>
//           <Heart
//             size={20}
//             className={isFavorite ? "text-red-500 fill-red-500" : ""}
//           />
//         </button>
//       </div>
//     </div>
//   );
// };

// export default SongCard;
