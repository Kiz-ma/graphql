import { useState } from "react";
import { useNavigate } from "react-router-dom";

interface ProfileData {
    name: String;
    location: String;
    bio: String;
    profilePicture: String;
    likedMovies: String[];
    dislikeMovies: String[];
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

  const handleSubmit = () => {

    // needs to be changed later, so profiles saves to backend
    console.log("Profile data:", profileData);
    localStorage.setItem("profile", JSON.stringify(profileData));
    navigate("/dashboard");
  };


 return (
   <div className="min=h screen bg-white p-8">
     <div className="max-w-4xl mx-auto">
       <div className="mb-8">
         <p style={{ fontFamily: "impact" }}>
           Step {currentStep} of 3: Profile Setup
         </p>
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
     </div>
   </div>
 );
}

 export default ProfileSetup;
 