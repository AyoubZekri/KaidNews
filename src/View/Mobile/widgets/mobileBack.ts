import { createContext, useContext } from 'react';

/** The page's way back (a page opened from «المزيد»): the app bar shows a back button for it */
export const MobileBackContext = createContext<(() => void) | null>(null);

export const useMobileBack = () => useContext(MobileBackContext);
