import { CardStyleInterpolators } from '@react-navigation/stack';
import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';


import Splash from './screens/Splash';
import Login from './screens/Login';
import Register from './screens/Register';
import Home from './screens/Home';
import WaterIntake from './screens/WaterIntake';
import ProfileHealth from './screens/ProfileHealth';
import HealthHistory from './screens/HealthHistory';
import WorkoutDetail from './screens/WorkoutDetail';
import Meals from './screens/Meals';
import Vitality from './screens/Vitality';

const Stack = createStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="Splash"
        screenOptions={{
          headerShown: false,
          //giúp màn hình trượt ngang mượt mà
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS
        }}
      >

        <Stack.Screen name="Splash" component={Splash} />

        <Stack.Screen name="Login" component={Login} />

        <Stack.Screen name="Register" component={Register} />

        <Stack.Screen name="Home" component={Home} />
        <Stack.Screen name="WaterIntake" component={WaterIntake} />
        <Stack.Screen name="ProfileHealth" component={ProfileHealth} />
        <Stack.Screen name="HealthHistory" component={HealthHistory} />
        <Stack.Screen name="WorkoutDetail" component={WorkoutDetail} />
        <Stack.Screen name="Meals" component={Meals} />
        <Stack.Screen name="Vitality" component={Vitality} />

      </Stack.Navigator>
    </NavigationContainer>
  );
}