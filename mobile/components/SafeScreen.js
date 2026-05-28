import React from 'react';
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  View
} from 'react-native';

const SafeScreen = ({ children, backgroundColor = '#FFF' }) => {
  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      {/*StatusBar giúp chỉnh màu các icon pin, sóng thành màu đen/trắng */}
      <StatusBar barStyle="dark-content" backgroundColor={backgroundColor} />

      <View style={styles.container}>
        {children}
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
});

export default SafeScreen;