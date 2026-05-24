import axios from 'axios';

const BASE_URL = 'http://192.168.100.223:8000/';

export const endpoints = {
    // AUTH
    'login': '/o/token/',
    'logout': '/o/revoke_token/',
    // USERS
    'register': '/accounts/register/',
    'current_user': '/accounts/users/current-user/',
    'change_password': '/accounts/users/current-user/change-password/',
    'forgot_password': '/accounts/forgot-password/',
    'reset_password': '/accounts/reset-password/',
    // EXPERTS
    'experts':'/accounts/experts/',
    'expert_me':'/accounts/experts/me/',
    'expert_detail':(expertId) => `/accounts/experts/${expertId}/`,
    'expert_connect':(expertId) => `/accounts/experts/${expertId}/connect/`,
    'expert_clients':(expertId) => `/accounts/experts/${expertId}/clients/`,
    // CONNECTIONS
    'connections':'/accounts/connections/',
    'connection_detail':(connectionId) => `/accounts/connections/${connectionId}/`,
    'connection_messages':(connectionId) => `/accounts/connections/${connectionId}/messages/`,
    // HEALTH PROFILE
    'health_profile':'/health-profile/me/',
    'daily_trackings':'/health-profile/daily-trackings/',
    'daily_tracking_detail':(trackingId) => `/health-profile/daily-trackings/${trackingId}/`,
    // WORKOUT
    'exercises': '/workouts/exercises/',
    'exercise_detail': (exerciseId) => `/workouts/exercises/${exerciseId}/`,
    'workout_plans': '/workouts/plans/',
    'workout_plan_detail':(planId) => `/workouts/plans/${planId}/`,
    'plan_exercises':(planId) => `/workouts/plans/${planId}/exercises/`,
    'workout_sessions': '/workouts/sessions/',
    'workout_session_detail':(sessionId) => `/workouts/sessions/${sessionId}/`,
    // NUTRITION
    'nutrition_plans':       '/nutritions/plans/',
    'nutrition_plan_detail': (planId)         => `/nutritions/plans/${planId}/`,
    'meals':                 (planId)         => `/nutritions/plans/${planId}/meals/`,
    'meal_detail':           (mealId)         => `/nutritions/meals/${mealId}/`,
    'meal_foods':            (mealId)         => `/nutritions/meals/${mealId}/foods/`,
    'meal_food_detail':      (mealId, fiId)   => `/nutritions/meals/${mealId}/foods/${fiId}/`,
    // JOURNAL
    'journals': '/journals/',
    'journal_detail':(journalId) => `/journals/${journalId}/`,
    // REMINDERS
    'reminders': '/reminders/',
    'reminder_detail':(reminderId) => `/reminders/${reminderId}/`,
    // STATISTICS
    'statistics':'/statistics/',
    // NOTIFICATIONS
    'notifications': '/notifications/',
    'notification_detail':(notificationId) => `/notifications/${notificationId}/`,
};

const Apis = axios.create({
    baseURL: BASE_URL,
});

export const authApis = (token) => {
    return axios.create({
        baseURL: BASE_URL,
        headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
        }
    });
}

export default Apis;
