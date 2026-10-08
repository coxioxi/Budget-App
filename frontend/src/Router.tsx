import { createBrowserRouter } from "react-router-dom";
import App from "./App";
import Signup from "./pages/Signup";
import Signin from "./pages/Signin";
import Dashboard from "./pages/Dashboard";
import VerifyEmail from "./pages/VerifyEmail";

export const router = createBrowserRouter([
    {path: "/", element: <App />},
    {path: "/verify-email", element: <VerifyEmail />},
    {path: "/signup", element: <Signup />},
    {path: "/signin", element: <Signin />},
    {path: "/dashboard", element: <Dashboard />}
])