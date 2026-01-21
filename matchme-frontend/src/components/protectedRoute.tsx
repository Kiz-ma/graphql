import { Navigate, Outlet, useNavigate, useLocation } from "react-router-dom";
import { authService } from "../services/authService";

function ProtectedRoute() {
    const navigate = useNavigate();
    const location = useLocation();

    //check if user is authenticated, if not, mf is banished to the log in page
    if (!authService.isAuthenticated()) {
        return <Navigate to="/login" replace />;
    }

    const handleLogout = async () => {
        await (window as any).disconnectSocket?.();
        authService.logout();
        navigate("/login");
    };

    const handleBack = () => {
        navigate(-1);
    };

    return (
        <>
            <Outlet />
            {location.pathname !== "/MainPage" && !location.pathname.startsWith("/chat") && !location.pathname.startsWith("/profile-setup") && (
                <button
                    onClick={handleBack}
                    className="fixed bottom-6 left-6 z-50 border-4 border-green-500 bg-black/90 text-green-500 px-6 py-3 font-bold text-xl alien-glow hover:bg-green-900/50 hover:text-white transition-all hover:scale-105"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    BACK
                </button>
            )}
            {!location.pathname.startsWith("/chat") && (
                <button
                    onClick={handleLogout}
                    className="fixed bottom-6 right-6 z-50 border-4 border-red-500 bg-black/90 text-red-500 px-6 py-3 font-bold text-xl alien-glow-red hover:bg-red-900/50 hover:text-white transition-all hover:scale-105"
                    style={{ fontFamily: "Sevastopol Interface" }}
                >
                    LOGOUT
                </button>
            )}
        </>
    );
}

export default ProtectedRoute;