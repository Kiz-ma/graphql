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
    <div className="w-full max-w-[1600px] mx-auto border-4 border-green-400 alien-glow p-8 my-4">
      <h2
        className="text-5xl mb-8 text-green-900 text-center"
        style={{ fontFamily: "Sevastopol Interface" }}
      >
        CREATE YOUR PROFILE
      </h2>

      <div className="flex gap-8">
        {/* Left Side - Profile Picture Upload */}
        <div className="w-1/3">
          <div>
            <label
              className="block mb-4 text-3xl font-bold text-green-600"
              style={{ fontFamily: "Sevastopol Interface" }}
            >
              Profile Picture:
            </label>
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
              className="border-4 border-black h-80 flex flex-col items-center justify-center cursor-pointer hover:bg-green-100 transition-colors relative group"
            >
              {profileData.profilePicture ? (
                <>
                  <img
                    src={profileData.profilePicture}
                    alt="Profile preview"
                    className="w-full h-full object-cover"
                  />
                  {/* Overlay hint on hover */}
                  <div className="absolute inset-0 bg-black bg-opacity-50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <p
                      style={{ fontFamily: "Sevastopol Interface" }}
                      className="text-white text-2xl text-center px-4"
                    >
                      Click to change picture
                    </p>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <p
                    style={{ fontFamily: "Sevastopol Interface" }}
                    className="text-3xl mb-2 text-green-600 font-bold"
                  >
                    📷
                  </p>
                  <p
                    style={{ fontFamily: "Sevastopol Interface" }}
                    className="text-2xl text-gray-600"
                  >
                    Click to upload
                  </p>
                  <p
                    style={{ fontFamily: "Sevastopol Interface" }}
                    className="text-xl text-gray-500 mt-2"
                  >
                    Profile Picture
                  </p>
                </div>
              )}
            </label>
          </div>
        </div>

        {/* Right Side - Info Fields */}
        <div className="flex-1">
          <div className="space-y-6">
            {/* Name Field */}
            <div>
              <label
                className="block mb-2 text-3xl font-bold text-green-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Name
              </label>
              <input
                value={profileData.name}
                onChange={(e) => {
                  if (e.target.value.length <= 50) {
                    handleChange("name", e.target.value);
                  }
                }}
                required
                className="w-full border-4 border-black p-4 text-2xl rounded-lg"
                style={{ fontFamily: "Sevastopol Interface" }}
                placeholder="John Match-me"
                maxLength={50}
              />
              <p
                className="text-lg mt-1 text-gray-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {profileData.name.length}/50 characters
              </p>
            </div>

            {/* Location Field */}
            <div>
              <label
                className="block mb-2 text-3xl font-bold text-green-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                Location
              </label>
              <input
                value={profileData.location}
                onChange={(e) => {
                  if (e.target.value.length <= 100) {
                    handleChange("location", e.target.value);
                  }
                }}
                required
                className="w-full border-4 border-black p-4 text-2xl rounded-lg"
                style={{ fontFamily: "Sevastopol Interface" }}
                placeholder="Match-me city"
                maxLength={100}
              />
              <p
                className="text-lg mt-1 text-gray-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {profileData.location.length}/100 characters
              </p>
            </div>

            {/* Bio Field */}
            <div>
              <label
                className="block mb-2 text-3xl font-bold text-green-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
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
                className="w-full border-4 border-black p-4 text-xl rounded-lg"
                style={{ fontFamily: "Sevastopol Interface" }}
                placeholder="Tell us about yourself..."
                rows={6}
                maxLength={500}
              />
              <p
                className="text-lg mt-1 text-gray-600"
                style={{ fontFamily: "Sevastopol Interface" }}
              >
                {profileData.bio.length}/500 characters
              </p>
            </div>

            {/* Next Button */}
            <button
              onClick={onNext}
              disabled={
                !profileData.name ||
                !profileData.location ||
                !profileData.bio ||
                !profileData.profilePicture
              }
              className="mt-6 border-4 border-black px-8 py-3 hover:bg-black hover:text-white disabled:opacity-50 disabled:cursor-not-allowed text-2xl"
              style={{ fontFamily: "Sevastopol Interface" }}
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
