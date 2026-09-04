import { useState } from 'react';
import React from 'react';
import { Link } from 'react-router-dom';
import { UserAuth } from '../context/AuthContext';

const Signup = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const session = UserAuth();
    console.log(session);

    return (
        <div className="min-h-screen bg-gray-900">
            <form className="max-w-md m-auto pt-24">
                <h2 className="font-bold pb-2 text-white">Sign up today!</h2>

                <div className="flex flex-col">
                    <input className="mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="email" placeholder="Email" />
                    <input className="p-3 mt-6 rounded-md border border-gray-400 bg-gray-800 p-3 text-white" type="password" placeholder="Password" />
                    <button className="mt-6 w-full rounded-md bg-blue-500 text-white" type="submit" disabled={loading}>
                        Sign up
                    </button>
                </div>

                <p className="pt-6 text-sm text-white">
                    Already have an account? <Link to="/Signin" className="text-blue-500 hover:underline">
                        Sign in!
                    </Link>
                </p>
            </form>
        </div>
    )
}

export default Signup;