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

  async getNextProfile(): Promise<ProfileResponse | null> {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${this.baseURL}/profile/next`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        if (response.status === 404) {
          return null;
        }
        throw new Error("failed to fetch profiel");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error fetching next profile", error);
      throw error;
    }
  }

  async likedProfiles(targetUserId: string): Promise<MatchRespone> {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${this.baseURL}/swipe/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUserId }),
      });

      if (!response.ok) {
        throw new Error("Failed to send link");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("error sending like:", error);
      throw error;
    }
  }

    async dislikedProfiles(targetUserId: string): Promise<MatchRespone> {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${this.baseURL}/swipe/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUserId }),
      });

      if (!response.ok) {
        throw new Error("Failed to send dislike");
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("error sending dislike:", error);
      throw error;
    }
  }

  async getMatches(): Promise<MatchListItem[]> {
    try {
      const token = localStorage.getItem("token");
      const response = await fetch(`${this.baseURL}/swipe/like`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ targetUserId }),
      });

      if (!response.ok) {
        throw new Error("Failed to fetch matches");
      }

        const data = await response.json();
      return data;
    } catch (error) {
      console.error("error sending dislike:", error);
      throw error;
  }
}
}

export const matchingService = new MatchignSerivce();