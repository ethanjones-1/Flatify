// UserContext.js
import React, { createContext, useState } from 'react';

export const UserContext = createContext();

export const UserProvider = ({ children }) => {
  const [user, setUser] = useState('null');
  const [houseId, setHouseId] = useState('null');


  return (
    <UserContext.Provider value={{ user, setUser, houseId, setHouseId }}>
      {children}
    </UserContext.Provider>
  );
};