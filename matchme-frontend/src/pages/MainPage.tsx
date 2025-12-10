import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  id: string;
  name: string;
  location: string;
  bio: string;
  profilePicture: string;
  likedMovies: string[];
  dislikedMovies: string[];
}

interface Match {
  id: string;
  name: string;
  profilePicture: string;
  lastMessage?: string;
}

function MainPage() {
  const navigate = useNavigate();



export default MainPage;
