import {StrictMode} from "react";
import {createRoot} from "react-dom/client";
import {RouterProvider} from "react-router-dom";
import {router} from "./Router.tsx";

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <>
            <h1 className="text-center pt-4 text-3xl">
                Hello, World!
            </h1>
        </>
        <RouterProvider router={router} />
    </StrictMode>,
)