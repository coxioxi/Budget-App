import {createContext, useContext, useState, type ReactNode} from "react";

const AuthContext = createContext({});

export const AuthContextProvider = ({children}: {children: ReactNode}) => {
    const [session, setSession] = useState(undefined);

    return (
        <AuthContext.Provider value={{ session }}>
            {children}
        </AuthContext.Provider>
    )
}

export const UserAuth = () => {
    return useContext(AuthContext);
}