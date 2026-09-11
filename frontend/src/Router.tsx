import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import Signup from "./components/Signup";
import Signin from "./components/Signin";
import Dashboard from "./components/Dashboard";
import VerifyEmail from "./components/VerifyEmail";

export const router = createBrowserRouter([
    {path: "/", element: <App />},
    {path: "/verify-email", element: <VerifyEmail />},
    {path: "/signup", element: <Signup />},
    {path: "/signin", element: <Signin />},
    {path: "/dashboard", element: <Dashboard />}
])