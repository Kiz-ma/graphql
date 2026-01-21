import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import "../styles/crt-effect.css";
import type { ProfileData, Movie, Actor } from "../types/types";
import Step2Genres from "./ProfileSetup-windows/Step2Genres";
import Step3Actors from "./ProfileSetup-windows/Step3Actors";

function ProfileSetup() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: null,
    favoriteMovies: [],
    dislikedMovies: [],
    favoriteGenres: [],
    dislikedGenres: [],
    favoriteActors: [],
    dislikedActors: [],
  });

  useEffect(() => {
    const fetchUserInfo = async () => {
      const token = localStorage.getItem("authToken");
      if (!token) return;

      try {
        const response = await fetch("http://localhost:9090/api/me", {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (response.ok) {
          const data = await response.json();
          // Pre-fill name if it exists
          if (data.name) {
            setProfileData((prev) => ({ ...prev, name: data.name }));
          }
        }
      } catch (err) {
        console.error("Failed to fetch user info", err);
      }
    };
    fetchUserInfo();
  }, []);

  const handleNext = () => {
    if (currentStep < 5) setCurrentStep(currentStep + 1);
  };

  const handleBack = () => {
    if (currentStep > 1) setCurrentStep(currentStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setErrorMessage(null);

    const token = localStorage.getItem("authToken");
    if (!token) {
      setErrorMessage("No authentication token found.");
      setLoading(false);
      return;
    }

    // 1. Prepare the JSON DTO
    const profileDto = {
      firstName: profileData.name.split(" ")[0] || "",
      lastName: profileData.name.split(" ").slice(1).join(" ") || "",
      location: profileData.location,
      latitude: profileData.latitude || null,
      longitude: profileData.longitude || null,
      bio: profileData.bio,
      maxDistance: profileData.maxDistance || 50,
      removePhoto: profileData.removePhoto || false,
      favoriteMovies: profileData.favoriteMovies.map((m: Movie) =>
        Number(m.id)
      ),
      dislikedMovies: profileData.dislikedMovies.map((m: Movie) =>
        Number(m.id)
      ),
      favoriteGenres: profileData.favoriteGenres,
      dislikedGenres: profileData.dislikedGenres,
      favoriteActors: profileData.favoriteActors.map((a: Actor) => Number(a.id)),
      dislikedActors: profileData.dislikedActors.map((a: Actor) => Number(a.id)),
    };

    // 2. Build FormData
    const formData = new FormData();
    formData.append(
      "data",
      new Blob([JSON.stringify(profileDto)], { type: "application/json" })
    );

    if (profileData.profilePicture instanceof File) {
      formData.append("image", profileData.profilePicture);
    }

    try {
      const response = await fetch("http://localhost:9090/api/me", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (response.status === 403) {
        throw new Error("Access Denied: Check backend CORS/Security settings.");
      }

      if (!response.ok) {
        const errorData = await response.text();
        throw new Error(errorData || "Update failed");
      }

      navigate("/MainPage");
    } catch (error: any) {
      setErrorMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <AlienBackground />
      <div className="min-h-screen p-4 md:p-8 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="mb-4 md:mb-8">
            <p
              className="text-xl md:text-2xl lg:text-3xl text-green-400 alien-glow text-center md:text-left"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Step {currentStep} of 5: Profile Setup
            </p>
          </div>

          {errorMessage && (
            <div
              className="mb-4 p-3 md:p-4 bg-red-900/40 border border-red-500 md:border-2 text-red-200 alien-glow text-sm md:text-base"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Error: {errorMessage}
            </div>
          )}

          {currentStep === 1 && (
            <Step1BasicInfo
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
            />
          )}

          {currentStep === 2 && (
            <Step2Genres
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 3 && (
            <Step2Movies
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 4 && (
            <Step3Actors
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}

          {currentStep === 5 && (
            <div className={loading ? "opacity-50 pointer-events-none" : ""}>
              <Step3Confirmation
                profileData={profileData}
                onSubmit={handleSubmit}
                onBack={handleBack}
              />
              {loading && (
                <p
                  className="text-green-500 mt-4 text-center animate-pulse text-base md:text-lg"
                  style={{ fontFamily: "Sevastopol Interface" }}
                >
                  Saving profile...
                </p>
              )}
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default ProfileSetup;
