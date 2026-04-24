import React, { useState } from 'react';
import {
    View,
    Text,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    SafeAreaView,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TouchableWithoutFeedback,
    Keyboard,
    Dimensions
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import GradientBackground from '../components/GradientBackground'; // Dùng áo khoác loang màu
import Styles from '../styles/Styles'; // Dùng style nút bấm chung

const { width, height } = Dimensions.get('window');

const Register = () => {
    const navigation = useNavigation();

    // Tạo 3 state cho 3 ô nhập liệu
    const [fullName, setFullName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false); // khỉ nhắm/mở mắt

    return (
        <GradientBackground>
            <SafeAreaView style={styles.container}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>

                        {/* NÚT BACK */}
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.absoluteBackBtn}
                        >
                            <Text style={styles.backText}>← Back</Text>
                        </TouchableOpacity>

                        {/* Bọc chống che bàn phím y chang Login */}
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={{ flex: 1 }}
                            keyboardVerticalOffset={Platform.OS === 'android' ? -50 : 0}
                        >
                            <ScrollView
                                contentContainerStyle={styles.scrollContent}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                bounces={false}
                            >
                                <View style={styles.centerContainer}>

                                    {/* Tiêu đề trang đăng ký */}
                                    <View style={styles.headerSection}>
                                        <Text style={styles.welcomeText}>Create Account</Text>
                                        <Text style={styles.subText}>Join HealthTrack today</Text>
                                    </View>

                                    {/* Hộp form trắng */}
                                    <View style={styles.form}>

                                        {/* Ô 1: Full Name */}
                                        <View style={styles.inputContainer}>
                                            <Text style={styles.label}>Full Name</Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="e.g. Thy Ngan"
                                                placeholderTextColor="#999"
                                                value={fullName}
                                                onChangeText={setFullName}
                                                autoCapitalize="words"
                                            />
                                        </View>

                                        {/* Ô 2: Username */}
                                        <View style={styles.inputContainer}>
                                            <Text style={styles.label}>Username</Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="thyngan123"
                                                placeholderTextColor="#999"
                                                value={username}
                                                onChangeText={setUsername}
                                                autoCapitalize="none"
                                            />
                                        </View>

                                        {/* Ô 3: Password */}
                                        <View style={styles.inputContainer}>
                                            <Text style={styles.label}>Password</Text>
                                            <View style={styles.passwordWrapper}>
                                                <TextInput
                                                    style={styles.inputPassword}
                                                    placeholder="••••••••"
                                                    placeholderTextColor="#999"
                                                    value={password}
                                                    onChangeText={setPassword}
                                                    secureTextEntry={!showPassword}
                                                />
                                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                                    <Text style={{ fontSize: 18 }}>{showPassword ? '🙉' : '🙈'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>

                                        {/* Nút Đăng ký */}
                                        <View style={styles.actionSection}>
                                            <TouchableOpacity style={Styles.button}
                                            onPress={() => navigation.navigate('Login')}>
                                                <Text style={Styles.buttonText}>Sign Up</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* Footer: Chuyển về trang Login nếu đã có tài khoản */}
                                    <View style={styles.footer}>
                                        <Text style={styles.footerText}>Already have an account? </Text>
                                        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                            <Text style={styles.signUpText}>Sign In</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </ScrollView>
                        </KeyboardAvoidingView>
                    </View>
                </TouchableWithoutFeedback>
            </SafeAreaView>
        </GradientBackground>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 25,
        paddingTop: height * 0.1,
        paddingBottom: 40
    },
    centerContainer: { width: '100%' },
    absoluteBackBtn: {
        position: 'absolute',
        top: height * 0.05,
        left: width * 0.05,
        padding: 10,
        zIndex: 999
    }, // Đoạn nãy của bà bị đứt ngang ngay chỗ này nè
    backText: { fontSize: 16, color: '#666', fontWeight: 'bold' },
    headerSection: { alignItems: 'center', marginBottom: height * 0.03 },
    welcomeText: { fontSize: 32, fontWeight: 'bold', color: '#1A1A1A', textAlign: 'center' },
    subText: { fontSize: 16, color: '#666', marginTop: 8, textAlign: 'center' },
    form: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3
    },
    inputContainer: { marginBottom: 16 },
    label: { fontSize: 14, fontWeight: '700', color: '#1A1A1A', marginBottom: 8 },
    input: {
        width: '100%',
        height: 52,
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        paddingHorizontal: 15,
        borderWidth: 1,
        borderColor: '#F1F3F5',
        color: '#000'
    },
    passwordWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F3F5',
        paddingRight: 15,
    },
    inputPassword: { flex: 1, height: 52, paddingHorizontal: 15, color: '#000' },
    actionSection: { alignItems: 'center', marginTop: 10 },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: height * 0.04,
    },
    footerText: { color: '#666', fontSize: 15 },
    signUpText: { color: '#006B3C', fontWeight: 'bold', fontSize: 15 }
});

export default Register;