export interface ProfileResponse {
    id: string;
    name: string;
    location: string;
    bio: string;
    profilePicture: string;
    likedMovies: string[];
    dislikedMovies: string[];
}

export interface MatchRespone {
  isMatch: boolean;
  matchedUserid?: {
    id: string;
    name: string;
    profilePicture: string;
  };
}

export interface MatchListItem {
    id: string;
    name: string;
    profilePicture: string;
    lastMessage?: string;
}

class MatchignSerivce {
    private baseURL = "/api";

    
}