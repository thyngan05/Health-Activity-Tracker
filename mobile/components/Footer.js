import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';

const Footer = () => {
  const navigation = useNavigation();
  const route = useRoute();

  const isActive = (screenName) => route.name === screenName;

  const NavItem = ({ icon, label, target, hasOutline = true }) => {
    const active = isActive(target);
    // Màu xanh đậm bà thích: #006B3C hoặc #22C55E tuỳ bà chọn nhé
    const activeColor = "#006B3C";
    const inactiveColor = "#999";

    return (
      <TouchableOpacity
        style={styles.navItem}
        onPress={() => !active && navigation.navigate(target)}
      >
        <MaterialCommunityIcons
          name={active ? icon : (hasOutline ? `${icon}-outline` : icon)}
          size={26} // Size to như Reminders nè
          color={active ? activeColor : inactiveColor}
        />
        <Text style={[
          styles.navText,
          active && { color: activeColor, fontWeight: 'bold' } // Chữ đậm và xanh khi active
        ]}>
          {label}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.bottomNav}>
      <NavItem icon="home" label="Home" target="Home" />
      <NavItem icon="dumbbell" label="Workouts" target="WorkoutDetail" hasOutline={false} />
      <NavItem icon="silverware-fork-knife" label="Meals" target="Meals" hasOutline={false} />
      <NavItem icon="chart-box" label="Vitality" target="Vitality" />
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNav: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    paddingVertical: 12,
    borderTopWidth: 1,
    borderColor: '#EEE',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 30 : 20,
    backgroundColor: '#FFF',
  },
  navItem: { alignItems: 'center', flex: 1, justifyContent: 'center' },
  navText: { fontSize: 10, color: '#999', marginTop: 4 },
});

export default Footer;