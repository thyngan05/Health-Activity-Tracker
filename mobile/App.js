import React, { useContext } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator, CardStyleInterpolators } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { PaperProvider, MD3LightTheme } from 'react-native-paper';
import { MyUserProvider, MyUserContext } from './configs/Contexts';

// Import các màn hình
import Splash          from './screens/User/Splash';
import Login           from './screens/User/Login';
import Register        from './screens/User/Register';
import ForgotPassword  from './screens/User/ForgotPassword';
<<<<<<< HEAD
import Home            from './screens/Home/Home';
import WaterIntake     from './screens/Health/WaterIntake';
import ProfileHealth   from './screens/Health/ProfileHealth';
import HealthHistory   from './screens/Health/HealthHistory';
import WorkoutList     from './screens/Workout/WorkoutList';
import WorkoutDetail   from './screens/Workout/WorkoutDetail';
import Meals           from './screens/Nutrition/Meals';
import Vitality        from './screens/Journal/Vitality';
import Reminders       from './screens/Reminder/Reminders';
=======
import Home          from './screens/Home/Home';
import WaterIntake   from './screens/Health/WaterIntake';
import ProfileHealth from './screens/Health/ProfileHealth';
import HealthHistory from './screens/Health/HealthHistory';
import WorkoutDetail   from './screens/Workout/WorkoutDetail';
import NutritionPlans from './screens/Nutrition/NutritionPlans';
import Meals          from './screens/Nutrition/Meals';
import Vitality      from './screens/Journal/Vitality';
import Reminders     from './screens/Reminder/Reminders';
>>>>>>> 7181c19101186a5e745953261ae614131dc9f3c6
import Experts         from './screens/Expert/Experts';
import ExpertProfile   from './screens/Expert/ExpertProfile';
import ExpertDashboard from './screens/Expert/ExpertDashboard';
import Chat            from './screens/Expert/Chat';
import ProfileUser     from './screens/Profile/ProfileUser';
import EditProfile     from './screens/Profile/EditProfile';
<<<<<<< HEAD
import AddExerciseToPlan from './screens/Workout/AddExerciseToPlan';
=======
import Notifications   from './screens/Notifications/Notifications';
import Statistics     from './screens/Statistics/Statistics';
>>>>>>> 7181c19101186a5e745953261ae614131dc9f3c6

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const ACTIVE_COLOR   = '#006B3C';
const INACTIVE_COLOR = '#999';
const stackOptions   = {
  headerShown: false,
  cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
};

const AuthStack = () => (
  <Stack.Navigator screenOptions={stackOptions} initialRouteName="Splash">
    <Stack.Screen name="Splash"          component={Splash} />
    <Stack.Screen name="Login"           component={Login} />
    <Stack.Screen name="Register"        component={Register} />
    <Stack.Screen name="ForgotPassword"  component={ForgotPassword} />
  </Stack.Navigator>
);

const HomeStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="Home"            component={Home} />
    <Stack.Screen name="WaterIntake"     component={WaterIntake} />
    <Stack.Screen name="ProfileHealth"   component={ProfileHealth} />
    <Stack.Screen name="HealthHistory"   component={HealthHistory} />
    <Stack.Screen name="Reminders"       component={Reminders} />
    <Stack.Screen name="Experts"         component={Experts} />
    <Stack.Screen name="ExpertProfile"   component={ExpertProfile} />
    <Stack.Screen name="ExpertDashboard" component={ExpertDashboard} />
    <Stack.Screen name="Chat"            component={Chat} />
<<<<<<< HEAD
    <Stack.Screen name="AddExerciseToPlan" component={AddExerciseToPlan} options={{ title: 'Chọn bài tập' }} />
=======
    <Stack.Screen name="Notifications"   component={Notifications} />
    <Stack.Screen name="Statistics"      component={Statistics} />
>>>>>>> 7181c19101186a5e745953261ae614131dc9f3c6
  </Stack.Navigator>
);

// Đã tối ưu WorkoutStack: Loại bỏ ExerciseDetail
const WorkoutStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="WorkoutList"   component={WorkoutList} />
    <Stack.Screen name="WorkoutDetail" component={WorkoutDetail} />
    <Stack.Screen name="AddExerciseToPlan" component={AddExerciseToPlan} />
  </Stack.Navigator>
);

const NutritionStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="NutritionPlans" component={NutritionPlans} />
    <Stack.Screen name="Meals"          component={Meals} />
  </Stack.Navigator>
);

const VitalityStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="Vitality" component={Vitality} />
  </Stack.Navigator>
);

const ProfileStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="ProfileUser" component={ProfileUser} />
    <Stack.Screen name="EditProfile" component={EditProfile} />
    <Stack.Screen name="Statistics"  component={Statistics} />
  </Stack.Navigator>
);

const ExpertMgmtStack = () => (
  <Stack.Navigator screenOptions={stackOptions}>
    <Stack.Screen name="ExpertDashboard" component={ExpertDashboard} />
    <Stack.Screen name="Chat"            component={Chat} />
    <Stack.Screen name="NutritionPlans"  component={NutritionPlans} />
    <Stack.Screen name="Meals"           component={Meals} />
    <Stack.Screen name="Reminders"       component={Reminders} />
  </Stack.Navigator>
);

const tabIcon = (name) => ({ color, size }) => (
  <MaterialCommunityIcons name={name} size={size} color={color} />
);

const UserTabs = () => {
  const [{ user }] = useContext(MyUserContext);
  const isExpert = user?.role === 'expert';
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: ACTIVE_COLOR,
        tabBarInactiveTintColor: INACTIVE_COLOR,
        tabBarStyle: { paddingBottom: 5, height: 60 },
      }}
    >
      <Tab.Screen name="HomeTab"      component={HomeStack}      options={{ title: 'Home',     tabBarIcon: tabIcon('home') }} />
      <Tab.Screen name="WorkoutTab"   component={WorkoutStack}   options={{ title: 'Workouts', tabBarIcon: tabIcon('dumbbell') }} />
      <Tab.Screen name="NutritionTab" component={NutritionStack} options={{ title: 'Meals',    tabBarIcon: tabIcon('silverware-fork-knife') }} />
      <Tab.Screen name="VitalityTab"  component={VitalityStack}  options={{ title: 'Vitality', tabBarIcon: tabIcon('chart-box') }} />
      {isExpert && (
        <Tab.Screen name="ExpertMgmtTab" component={ExpertMgmtStack} options={{ title: 'Kết Nối', tabBarIcon: tabIcon('account-group') }} />
      )}
      <Tab.Screen name="ProfileTab"   component={ProfileStack}   options={{ title: 'Profile',  tabBarIcon: tabIcon('account') }} />
    </Tab.Navigator>
  );
};

const RootNavigator = () => {
  const [{ token }] = useContext(MyUserContext);
  return token ? <UserTabs /> : <AuthStack />;
};

const paperTheme = {
  ...MD3LightTheme,
  colors: {
    ...MD3LightTheme.colors,
    primary: '#006B3C',
    onPrimary: '#FFFFFF',
    secondary: '#1976D2',
    background: '#F8F9FA',
    surface: '#FFFFFF',
  },
};

export default function App() {
  return (
    <PaperProvider theme={paperTheme}>
      <MyUserProvider>
        <NavigationContainer>
          <RootNavigator />
        </NavigationContainer>
      </MyUserProvider>
    </PaperProvider>
  );
}