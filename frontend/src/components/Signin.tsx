import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserAuth } from "../context/AuthContext"; 

const Signin = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signInUser } = UserAuth();
    const navigate = useNavigate();

    const handleSignin = async () => {
        setLoading(true);
        setError('');

        try {
            const result = await signInUser({ email, password });

            if (result.success) {
                navigate("/dashboard");
            } else {
                setError(result.error || "An error occurred while signing in.");
            }
        } catch (error) {
            setError("An error occurred while signing in.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900">
            <form className="max-w-md m-auto pt-24" onSubmit={(e) => {e.preventDefault(); handleSignin()}}>
                <h2 className="font-bold pb-2 text-white text-center">Sign in to your account</h2>

                <div className="flex flex-col">
                    <input onChange={(e) => setEmail(e.target.value)} className="mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="email" placeholder="Email" />
                    <input onChange={(e) => setPassword(e.target.value)} className="p-3 mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="password" placeholder="Password" />
                    <button className="mt-6 w-full rounded-md bg-blue-500 text-white px-4" type="submit" disabled={loading}>
                        Sign in
                    </button>
                    {error && <p className="text-red-600 mt-2 text-center">{error}</p>}
                </div>

                <p className="pt-6 text-sm text-white text-center">
                    Don't have an account? <Link to="/Signup" className="text-blue-500 hover:underline">
                        Sign up!
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default Signin;