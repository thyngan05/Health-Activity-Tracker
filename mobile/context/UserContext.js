import React, { createContext, useState } from 'react';

// 1. Tạo cái "bể chứa" dữ liệu
export const UserContext = createContext();

// 2. Tạo cái "máy phát" dữ liệu (Provider)
export const UserProvider = ({ children }) => {
  // Đây là nơi lưu trữ Avatar dùng chung cho toàn App
  const [userAvatar, setUserAvatar] = useState('https://i.pravatar.cc/150?u=sarah');

  return (
    <UserContext.Provider value={{ userAvatar, setUserAvatar }}>
      {children}
    </UserContext.Provider>
  );
};