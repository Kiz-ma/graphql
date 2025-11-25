import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ProfileSetup() {
    name: String;
    location: String;
    bio: String;
    profilePicture: String;
    likedMovies: String;
    dislikeMovies: String;
}

function ProfileSetup() {

    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: "",
    likedMovies: [],
    dislikeMovies: [],
    });
}