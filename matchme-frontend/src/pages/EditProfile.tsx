import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Step1BasicInfo from "./ProfileSetup-windows/Step1basicInfo";
import Step2Movies from "./ProfileSetup-windows/Step2Movies";
import Step3Confirmation from "./ProfileSetup-windows/Step3Confirmation";
import AlienBackground from "../components/alien-background";
import { userService } from "../api/userService.ts";
import "../styles/crt-effect.css";
import type { ProfileData, Movie, Actor } from "../types/types.ts";
import Step2Genres from "./ProfileSetup-windows/Step2Genres";
import Step3Actors from "./ProfileSetup-windows/Step3Actors";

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
    favoriteGenres: [],
    dislikedGenres: [],
    favoriteActors: [],
    dislikedActors: [],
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
            year: movieData.release_date ? new Date(movieData.release_date).getFullYear() : "N/A"
          };
        };

        const fetchActorDetails = async (id: number): Promise<Actor> => {
          const resp = await fetch(`http://localhost:9090/api/movies/actors/${id}`);
          if (!resp.ok) throw new Error("Actor not found");
          const actorData = await resp.json();
          return {
            id: actorData.id,
            name: actorData.name,
            profilePath: actorData.profile_path ? `https://image.tmdb.org/t/p/w300${actorData.profile_path}` : "https://via.placeholder.com/300x450?text=No+Photo"
          };
        };

        // Enrich the ID lists into Full Object lists
        const [likedObjects, dislikedObjects, favActorObjects, dislikedActorObjects] = await Promise.all([
          Promise.all((data.favoriteMovies || []).map(fetchMovieDetails)),
          Promise.all((data.dislikedMovies || []).map(fetchMovieDetails)),
          Promise.all((data.favoriteActors || []).map(fetchActorDetails)),
          Promise.all((data.dislikedActors || []).map(fetchActorDetails))
        ]);

        // Populate the state
        setProfileData({
          name: `${data.firstName} ${data.lastName}`,
          location: data.location || "",
          latitude: data.latitude,
          longitude: data.longitude,
          bio: data.bio || "",
          profilePicture: data.profilePictureUrl || null,
          favoriteMovies: likedObjects,
          dislikedMovies: dislikedObjects,
          favoriteGenres: data.favoriteGenres || [],
          dislikedGenres: data.dislikedGenres || [],
          favoriteActors: favActorObjects,
          dislikedActors: dislikedActorObjects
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
        maxDistance: profileData.maxDistance,
        removePhoto: profileData.removePhoto,
        favoriteMovies: profileData.favoriteMovies.map(m => Number(m.id)),
        dislikedMovies: profileData.dislikedMovies.map(m => Number(m.id)),
        favoriteGenres: profileData.favoriteGenres,
        dislikedGenres: profileData.dislikedGenres,
        favoriteActors: profileData.favoriteActors.map(a => Number(a.id)),
        dislikedActors: profileData.dislikedActors.map(a => Number(a.id))
      };

      formData.append("data", new Blob([JSON.stringify(profileDto)], {
        type: "application/json"
      }));

      // 2. Handle Image
      // Only append if profilePicture is a new File object (from picker)
      if (profileData.profilePicture instanceof File) {
        formData.append("image", profileData.profilePicture);
      }

      const response = await fetch("http://localhost:9090/api/me", {
        method: "PATCH",
        headers: {
          "Authorization": `Bearer ${token}`,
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
    if (currentStep < 5) {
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
          className="text-4xl text-green-400 alien-glow animate-pulse font-sevastopol"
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
        <div className="min-h-screen flex flex-col items-center justify-center gap-6">
          <p
            className="text-4xl text-red-400 alien-glow-red text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            NO PROFILE FOUND
          </p>
          <p
            className="text-2xl text-green-300 text-center"
            style={{ fontFamily: "Sevastopol Interface" }}
          >
            Please create a profile first
          </p>
          <div className="flex gap-4">
            <button
              onClick={() => navigate("/ProfileSetup")}
              className="border-4 border-green-500 bg-green-600 hover:bg-green-700 px-8 py-3 text-black hover:text-white text-2xl font-bold alien-glow transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              CREATE PROFILE
            </button>
            <button
              onClick={() => navigate("/dashboard")}
              className="border-4 border-red-500 bg-red-900/50 hover:bg-red-700 px-8 py-3 text-red-300 hover:text-white text-2xl font-bold alien-glow-red transition-all"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              BACK TO DASHBOARD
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
        className={`min-h-screen p-8 relative z-10 ${submitting ? "opacity-50 pointer-events-none" : ""
          }`}
      >
        <div className="max-w-7xl mx-auto">
          {/* Header Removed */}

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
            <Step3Confirmation
              profileData={profileData}
              onSubmit={handleSubmit}
              onBack={handleBack}
            />
          )}

          {submitting && (
            <p className="text-green-500 mt-4 text-center animate-pulse font-sevastopol">
              UPLOADING TO SEVASTOPOL ARCHIVES...
            </p>
          )}
        </div>
      </div>
    </>
  );
}

export default EditProfile;
