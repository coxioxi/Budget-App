import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserAuth } from '../context/AuthContext';

const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const { signUpNewUser } = UserAuth();
    const navigate = useNavigate();

    const handleSignup = async () => {
        setLoading(true);

        try {
            const result = await signUpNewUser(email, password, confirmPassword);
            
            if (result.success) {
                navigate("/verify-email");
            }
            
        } catch (error) {
            setError("An error occurred while signing up.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-900">
            <form className="max-w-md m-auto pt-24" onSubmit={(e) => {e.preventDefault(); handleSignup()}}>
                <h2 className="font-bold pb-2 text-white text-center">Sign up today!</h2>

                <div className="flex flex-col">
                    <input onChange={(e) => setEmail(e.target.value)} className="mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="email" placeholder="Email" />
                    <input onChange={(e) => setPassword(e.target.value)} className="p-3 mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="password" placeholder="Password" />
                    <input onChange={(e) => setConfirmPassword(e.target.value)} className="p-3 mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="password" placeholder="Confirm Password" />
                    <button className="mt-6 w-full rounded-md bg-blue-500 text-white px-4" type="submit" disabled={loading}>
                        Sign up
                    </button>
                    {error && <p className="text-red-600 mt-2 text-center">{error}</p>}
                </div>

                <p className="pt-6 text-sm text-white text-center">
                    Already have an account? <Link to="/Signin" className="text-blue-500 hover:underline">
                        Sign in!
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default Signup;