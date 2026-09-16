import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserAuth } from "../context/AuthContext";

const VerifyEmail = () => {
    const { session } = UserAuth();
    const navigate = useNavigate();

    useEffect(() => {
        const createUser = async () => {
            if (!session) {
                return;
            }

            try {
                const response = await fetch("http://localhost:8080/api/users", {
                    method: "POST",
                    headers: {
                        Authorization: `Bearer ${session.access_token}`,
                        "Content-Type": "application/json",
                    },
                });

                if (!response.ok) {
                    throw new Error("Failed to create user");
                }

                navigate("/dashboard");
            } catch (error) {
                console.error("Error creating user:", error);
            }
        };

        createUser();
    }, [session, navigate]);
   return (
        <div className="min-h-screen bg-gray-900">
            <h1 className="text-white font-bold text-xl">Verify Your Email</h1>
            <p className="pt-6 text-sm text-white"> We've sent a confirmation link to your email address. Click the link to verify your account.</p>
        </div>   
    )
}

export default VerifyEmail;