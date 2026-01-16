import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import { userService } from "../api/userService.ts";
import "../styles/crt-effect.css";
import type { ProfileData, Movie } from "../types/types.ts";

function EditProfile() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [hasProfile, setHasProfile] = useState(false);

  const [profileData, setProfileData] = useState<ProfileData>({
    name: "",
    location: "",
    bio: "",
    profilePicture: null,
    favoriteMovies: [],
    dislikedMovies: [],
  });

  useEffect(() => {
    const initializeEditData = async () => {
      try {
        setLoading(true);
        const data = await userService.getMyProfile();

        // Helper to fetch movie details from your API
        const fetchMovieDetails = async (id: number): Promise<Movie> => {
          const resp = await fetch(`http://localhost:9090/api/movies/${id}`);
          if (!resp.ok) throw new Error("Movie not found");
          const movieData = await resp.json();
          return {
            id: movieData.id,
            title: movieData.title,
            posterUrl: `https://image.tmdb.org/t/p/w300${movieData.poster_path}`,
            year: movieData.release_date
              ? new Date(movieData.release_date).getFullYear()
              : "N/A",
          };
        };

        // Enrich the ID lists into Full Movie Object lists
        const [likedObjects, dislikedObjects] = await Promise.all([
          Promise.all((data.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((data.dislikedMovies || []).map(fetchMovieDetails)),
        ]);

        // Populate the state
        setProfileData({
          name: `${data.firstName} ${data.lastName}`,
          location: data.location || "",
          latitude: data.latitude,
          longitude: data.longitude,
          bio: data.bio || "",
          profilePicture: data.profilePictureUrl || null, // Keeping the filename string for now
          favoriteMovies: likedObjects,
          dislikedMovies: dislikedObjects,
        });

        setHasProfile(true);
      } catch (err) {
        console.error("Failed to load profile for editing:", err);
      } finally {
        setLoading(false);
      }
    };

    initializeEditData();
  }, []);

  const handleSubmit = async () => {
    setSubmitting(true);
    const token = localStorage.getItem("authToken");

    try {
      const formData = new FormData();

      // 1. Prepare JSON Data
      const profileDto = {
        firstName: profileData.name.split(" ")[0],
        lastName: profileData.name.split(" ").slice(1).join(" "),
        location: profileData.location,
        latitude: profileData.latitude,
        longitude: profileData.longitude,
        bio: profileData.bio,
        favoriteMovies: profileData.favoriteMovies.map((m) => Number(m.id)),
        dislikedMovies: profileData.dislikedMovies.map((m) => Number(m.id)),
      };

      formData.append(
        "data",
        new Blob([JSON.stringify(profileDto)], {
          type: "application/json",
        })
      );

      // 2. Handle Image
      // Only append if profilePicture is a new File object (from picker)
      if (profileData.profilePicture instanceof File) {
        formData.append("image", profileData.profilePicture);
      }

      const response = await fetch("http://localhost:9090/api/users/me", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      if (!response.ok) throw new Error("Update failed");

      alert("SYSTEM UPDATE COMPLETE: Profile Reconfigured.");
      navigate("/ViewProfile");
    } catch (error) {
      console.error("Submission error:", error);
      alert("CRITICAL ERROR: Transmission failed.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black">
        <p
          className="text-3xl md:text-4xl text-green-400 alien-glow animate-pulse"
          style={{ fontFamily: "Sevastopol Interface" }}
        >
          INITIALIZING NEURAL LINK...
        </p>
      </div>
    );
  }

  if (!hasProfile) {
    return (
      <>
        <AlienBackground />
        <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-4">
          <p
            className="text-3xl md:text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            NO PROFILE FOUND
          </p>
          <p
            className="text-xl md:text-2xl text-green-300 text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            Please create a profile first
          </p>
          <div className="flex flex-col sm:flex-row gap-4">
            <button
              onClick={() => navigate("/ProfileSetup")}
              className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-xl md:text-2xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CREATE PROFILE
            </button>
            <button
              onClick={() => navigate("/MainPage")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-8 py-3 text-red-300 hover:text-white text-xl md:text-2xl font-bold alien-glow-red transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              BACK TO MAINPAGE
            </button>
          </div>
        </div>
      </>
    );
  }

  return (
    <>
      <AlienBackground />
      <div
        className={`min-h-screen p-4 md:p-8 relative z-10 ${
          submitting ? "opacity-50 pointer-events-none" : ""
        }`}
      >
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="mb-6 md:mb-8 flex flex-col sm:flex-row gap-4 justify-between items-stretch sm:items-center">
            <p
              className="text-2xl md:text-3xl text-green-400 alien-glow"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              RECONFIGURING PROFILE - Step {currentStep} of 3
            </p>
            <button
              onClick={() => navigate("/MainPage")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 p-3 text-red-300 hover:text-white alien-glow-red text-xl md:text-2xl font-bold"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              ABORT
            </button>
          </div>

          {currentStep === 1 && (
            <Step1BasicInfo
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
            />
          )}
          {currentStep === 2 && (
            <Step2Movies
              profileData={profileData}
              setProfileData={setProfileData}
              onNext={handleNext}
              onBack={handleBack}
            />
          )}
          {currentStep === 3 && (
            <Step3Confirmation
              profileData={profileData}
              onSubmit={handleSubmit}
              onBack={handleBack}
            />
          )}

          {submitting && (
            <p
              className="text-green-500 mt-4 text-center animate-pulse text-xl md:text-2xl"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              UPLOADING TO SEVASTOPOL ARCHIVES...
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default EditProfile;