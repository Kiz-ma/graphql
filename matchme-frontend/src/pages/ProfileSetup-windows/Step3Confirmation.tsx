import { ProfileData } from "../../pages/ProfileSetup";


interface Step3Props {
  
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onSubmit: () => void;
  onBack: () => void;
}

function Step3Confirmation({profileData, onSubmit, onBack }: Step3Props) {
  
  return (
    <div className="border-4 border-black p-8">
      <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
        Profile overview
      </h2>

      <div className="space-y-4 mb-8">
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Name:
          </p>
          <p style={{ fontFamily: "impact" }}></p>
        </div>
        <div>
          <p className="font-bold" style={{ fontFamily: "impact" }}>
            Location:
          </p>
          <p style={{ fontFamily: "impact" }}>{profileData.location}</p>
        </div>
      </div>
      <p className="font-boldd" style={{ fontFamily: "impact" }}>
        Bio:
      </p>
      <p className="font-boldd" style={{ fontFamily: "impact" }}>
        Movies you like:
      </p>
      <ul className="list-disc list-inside">
        {profileData.likedMovies.map((movie: string, index: number) => (
          <li key={index} style={{ fontFamily: "impact"}}>
            {movie}
          </li>
        ))}
      </ul>
      <p className="font-bold" style={{ fontFamily: "impact"}}>
        Movies you dislike:
      </p>
      <ul className="List-disc list-inside">
        {profileData.dislikedMovies.map((movie: string, index: number) => (
          <li key={index} style={{ fontFamily: "impact "}}>
            {movie}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default Step3Confirmation;