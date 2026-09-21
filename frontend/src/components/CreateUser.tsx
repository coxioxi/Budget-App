import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { UserAuth } from "../context/AuthContext";

const CreateUser = () => {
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
                    body: JSON.stringify({
                        email: session.user.email,
                        id: session.user.id,
                    }),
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
}

export default CreateUser;
