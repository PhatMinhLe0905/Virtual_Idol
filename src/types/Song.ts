export interface Song {
  _id: string;
  title: string;
  artist: string;
  audioUrl: string;
  coverUrl?: string;
  genres: string[];
  // ⭐ RATING
  ratingAvg?: number;
  ratingCount?: number;
  userRating?: number;
  isPremium?: boolean;
  createdAt?: string;
}
