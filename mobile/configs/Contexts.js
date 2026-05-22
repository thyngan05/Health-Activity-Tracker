import { createContext, useReducer } from "react";

export const MyUserContext = createContext();

const initialState = {
    token: null,
    user: null,
    userAvatar: 'https://i.pravatar.cc/150?u=sarah',
};

export const MyUserReducer = (state, action) => {
    switch (action.type) {
        case "LOGIN":
            return { ...state, token: action.payload.token, user: action.payload.user };
        case "LOGOUT":
            return { ...initialState };
        case "SET_AVATAR":
            return { ...state, userAvatar: action.payload };
        default:
            return state;
    }
};

export const MyUserProvider = ({ children }) => {
    const [state, dispatch] = useReducer(MyUserReducer, initialState);
    return (
        <MyUserContext.Provider value={[state, dispatch]}>
            {children}
        </MyUserContext.Provider>
    );
};
