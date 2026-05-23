import { createContext, useReducer } from "react";
import { MyUserReducer } from "../reducers/MyUserReducer";

export const MyUserContext = createContext();

const initialState = {
    token: null,
    user: null,
    userAvatar: 'https://i.pravatar.cc/150?u=sarah',
};

export const MyUserProvider = ({ children }) => {
    const [state, dispatch] = useReducer(MyUserReducer, initialState);
    return (
        <MyUserContext.Provider value={[state, dispatch]}>
            {children}
        </MyUserContext.Provider>
    );
};
