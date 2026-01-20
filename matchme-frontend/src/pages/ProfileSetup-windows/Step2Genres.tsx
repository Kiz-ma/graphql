import type { ProfileData } from "../../types/types";

interface Step2GenresProps {
    profileData: ProfileData;
    setProfileData: React.Dispatch<React.SetStateAction<ProfileData>>;
    onNext: () => void;
    onBack: () => void;
}

const GENRES = [
    "Action", "Adventure", "Animation", "Comedy", "Crime",
    "Documentary", "Drama", "Family", "Fantasy", "History",
    "Horror", "Music", "Mystery", "Romance", "Science Fiction",
    "TV Movie", "Thriller", "War", "Western"
];

function Step2Genres({ profileData, setProfileData, onNext, onBack }: Step2GenresProps) {

    const toggleGenre = (genre: string) => {
        let newGenres = [...profileData.favoriteGenres];
        if (newGenres.includes(genre)) {
            newGenres = newGenres.filter((g) => g !== genre);
        } else {
            // Optional: Limit to 5 or so? Let's keep it open or limit to 10.
            // User didn't specify, but let's allow multiple.
            newGenres.push(genre);
        }
        setProfileData({ ...profileData, favoriteGenres: newGenres });
    };

    return (
        <div className="w-full max-w-[1600px] mx-auto border-2 md:border-4 border-green-400 alien-glow p-4 md:p-8 my-2 md:my-4 bg-black/80 backdrop-blur-sm">
            <h2
                className="text-2xl md:text-3xl lg:text-5xl mb-4 md:mb-6 text-green-400 text-center alien-glow"
                style={{ fontFamily: "Sevastopol Interface" }}
            >
                SELECT PREFERRED GENRES
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-8">
                {GENRES.map((genre) => {
                    const isSelected = profileData.favoriteGenres.includes(genre);
                    return (
                        <button
                            key={genre}
                            onClick={() => toggleGenre(genre)}
                            className={`
                p-4 border-2 transition-all text-lg md:text-xl font-bold uppercase tracking-wider
                ${isSelected
                                    ? "bg-green-600 border-green-400 text-black alien-glow"
                                    : "bg-black/50 border-green-800 text-green-700 hover:border-green-500 hover:text-green-400"}
              `}
                            style={{ fontFamily: "Sevastopol Interface" }}
                        >
                            {genre}
                        </button>
                    );
                })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 mt-4 md:mt-8">
                <button
                    onClick={onBack}
                    className="border-2 md:border-4 border-green-500 px-6 md:px-8 py-2 md:py-3 text-green-400 hover:bg-green-500 hover:text-black font-bold transition-colors text-base md:text-lg"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    BACK
                </button>
                <button
                    onClick={onNext}
                    className="flex-1 border-2 md:border-4 border-green-500 bg-green-600 px-6 md:px-8 py-2 md:py-3 text-black font-bold hover:bg-green-500 transition-all text-base md:text-lg"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    PROCEED TO MOVIES
                </button>
            </div>
        </div>
    );
}

export default Step2Genres;
