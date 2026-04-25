import axios from 'axios';

export const endpoints = {
    'register': '/auth/register/',
    'login': '/auth/login/',
    'refresh_token': '/auth/token/refresh/',
    'logout': '/auth/logout/',

    'health_profile': '/health/profile/',
    'bmi': '/health/bmi/',
    'workout_logs': '/health/workout-logs/',
    'water_logs': '/health/water-logs/',

    'workout_plans': '/plans/workout/',
    'meal_plans': '/plans/meal/',
    'suggest_meal': '/plans/meal/suggest/',
    'exercises': '/plans/exercises/',

};

const api = axios.create({
    baseURL: process.env.EXPO_PUBLIC_API_URL || 'https://api.healthtracker.app/api/v1/',
});

export default api;
