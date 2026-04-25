import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';

//loang màu dùng chung cho toàn App
const GradientBackground = ({ children }) => {
    return (
        <LinearGradient
            colors={['#4facfe', '#ffffff']}
            style={{ flex: 1 }}
        >
            {children}
        </LinearGradient>
    );
};

export default GradientBackground;