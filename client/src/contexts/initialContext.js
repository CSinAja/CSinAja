import { createContext } from 'react';

// initial skeleton, used for destructuring
// Context dipakai untuk "current account" (user yang sedang login)
export const authContext = createContext({
    user: null,
    login: () => { },
    logout: () => { }
});
