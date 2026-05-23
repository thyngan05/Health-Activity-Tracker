export const MyUserReducer = (current, action) => {
    switch (action.type) {
        case "LOGIN":
            return action.payload;
        case "LOGOUT":
            return { token: null, user: null, userAvatar: null };
        case "SET_AVATAR":
            return { ...current, userAvatar: action.payload };
    }

    return current;
}
