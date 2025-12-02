import type { ProfileData } from "../ProfileSetup";

interface Step1props {
  profileData: ProfileData;
  setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
  onNext: () => void;
}

function Step1BasicInfo({ profileData, setProfileData, onNext }: Step1props) {
  const handleChange = (field: keyof ProfileData, value: string) => {
    setProfileData({ ...profileData, [field]: value });
  };

  return (
    <div className="border-4 border-black p-8">
      <h2 className="text-3xl mb-6" style={{ fontFamily: "impact" }}>
        Insert info to get doxxed
      </h2>

      <div className="flex gap-6">
        <div className="w-1/3">
          <div>
            <label
              className="block mb-2"
              style={{ fontFamily: "impact" }}
            ></label>
            <input
              type="file"
              accept="image/*"
              id="profilePictureUpload"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    handleChange("profilePicture", reader.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
            <label
              htmlFor="profilePictureUpload"
              className="border-2 border-black h-80 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-100"
            >
              {profileData.profilePicture ? (
                <img
                  src={profileData.profilePicture}
                  alt="Profile preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <p
                  style={{ fontFamily: "impact" }}
                  className="text-center text-2xl"
                >
                  UPLOAD PROFILE PICTURE
                </p>
              )}
            </label>
          </div>
        </div>

        <div className="flex-1">
          <div className="space-y-4">
            <div>
              <label className="block mb-2" style={{ fontFamily: "impact" }}>
                Name
              </label>
              <input
                value={profileData.name}
                onChange={(e) => handleChange("name", e.target.value)}
                required
                className="w-full border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
                placeholder="John Match-me"
              />
            </div>

            <div>
              <label className="block mb-2" style={{ fontFamily: "impact" }}>
                Location
              </label>
              <input
                value={profileData.location}
                onChange={(e) => handleChange("location", e.target.value)}
                required
                className="w-full border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
                placeholder="Match-me city"
              />
            </div>

            <div>
              <label className="block mb-2" style={{ fontFamily: "impact" }}>
                Bio
              </label>
              <textarea
                value={profileData.bio}
                onChange={(e) => {
                  if (e.target.value.length <= 500) {
                    handleChange("bio", e.target.value);
                  }
                }}
                required
                className="w-full border-2 border-black p-2"
                style={{ fontFamily: "impact" }}
                placeholder="Tell us about yourself..."
                rows={4}
                maxLength={500}
              />
              <p className="text-sm mt-1" style={{ fontFamily: "impact" }}>
                {profileData.bio.length}/500 characters{" "}
              </p>
            </div>

            <button
              onClick={onNext}
              disabled={
                !profileData.name || !profileData.location || !profileData.bio
              }
              className="mt-6 border-2 border-black px-6 py-2 hover:bg-black hover:text-white disabled:opacity-50"
              style={{ fontFamily: "impact" }}
            >
              NEXT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Step1BasicInfo;
