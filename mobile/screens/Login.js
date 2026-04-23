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
    Dimensions // lấy tỉ lệ màn hình thực tế
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';

//lấy chiều cao và chiều rộng của điện thoại đang dùng
const { width, height } = Dimensions.get('window');

const Login = () => {
    const navigation = useNavigation();
    const [email, setEmail] = useState('');
    const [showPassword, setShowPassword] = useState(false); //mawts đang nhắm
    const [password, setPassword] = useState('');

    return (
        // Thêm LinearGradient bọc ngoài cùng để loang màu
        <LinearGradient
            colors={['#4facfe', '#ffffff']} // Màu xanh dương loang dần sang trắng
            style={{ flex: 1 }}
        >
            <SafeAreaView style={styles.container}>
                {/* Chạm ra ngoài để ẩn bàn phím */}
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>

                        {/* 1. NÚT BACK: Dùng tỉ lệ % để luôn né được thanh trạng thái trên mọi máy */}
                        <TouchableOpacity
                            onPress={() => navigation.goBack()}
                            style={styles.absoluteBackBtn}
                        >
                            <Text style={styles.backText}>← Back</Text>
                        </TouchableOpacity>

                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={{ flex: 1 }}
                            // Offset âm nhẹ để Android không bị đẩy nội dung quá đà
                            keyboardVerticalOffset={Platform.OS === 'android' ? -50 : 0}
                        >
                            <ScrollView
                                contentContainerStyle={styles.scrollContent}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                bounces={false}
                            >
                                <View style={styles.centerContainer}>

                                    {/* tiêu đè cách top một khoảng 10% chiều cao máy */}
                                    <View style={styles.headerSection}>
                                        <Text style={styles.welcomeText}>Welcome Back!</Text>
                                        <Text style={styles.subText}>Sign in to continue</Text>
                                    </View>

                                    {/* form trắng nhập liệu */}
                                    <View style={styles.form}>
                                        <View style={styles.inputContainer}>
                                            <Text style={styles.label}>Email Address</Text>
                                            <TextInput
                                                style={styles.input}
                                                placeholder="name@example.com"
                                                placeholderTextColor="#999"
                                                value={email}
                                                onChangeText={setEmail}
                                                keyboardType="email-address"
                                                autoCapitalize="none"
                                            />
                                        </View>

                                        <View style={styles.inputContainer}>
                                            <Text style={styles.label}>Password</Text>
                                            <View style={styles.passwordWrapper}>
                                                <TextInput
                                                    style={styles.inputPassword}
                                                    placeholder="••••••••"
                                                    placeholderTextColor="#999"
                                                    value={password}
                                                    onChangeText={setPassword}
                                                    secureTextEntry={!showPassword} // Chỗ này cực quan trọng nè!
                                                />
                                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                                    <Text style={{ fontSize: 18 }}>{showPassword ? '🙉' : '🙈'}</Text>
                                                </TouchableOpacity>
                                            </View>
                                        </View>
                                        {/* forgot pass */}
                                        <TouchableOpacity style={styles.forgotBtn}>
                                            <Text style={styles.forgotText}>Forgot Password?</Text>
                                        </TouchableOpacity>

                                        <View style={styles.actionSection}>
                                            <TouchableOpacity style={styles.loginButton}>
                                                <Text style={styles.loginButtonText}>Sign In</Text>
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    {/* footer */}
                                    <View style={styles.footer}>
                                        <Text style={styles.footerText}>Don't have an account? </Text>
                                        <TouchableOpacity>
                                            <Text style={styles.signUpText}>Sign Up</Text>
                                        </TouchableOpacity>
                                    </View>
                                </View>
                            </ScrollView>
                        </KeyboardAvoidingView>
                    </View>
                </TouchableWithoutFeedback>
            </SafeAreaView>
        </LinearGradient>
    );
};

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center', // căn giữa theo chiều dọc
        paddingHorizontal: 25,
        // tạo khoảng trống phía trên bằng 10% chiều cao màn hình
        paddingTop: height * 0.1,
        paddingBottom: 40
    },
    centerContainer: {
        width: '100%'
    },
    //chỉnh vtri nút Back
    absoluteBackBtn: {
        position: 'absolute',
        // cách top 5% và left 5% chiều rộng máy -> chỉnhdđể không bị đè bởi hàng hiện gi của đth
        top: height * 0.05,
        left: width * 0.05,
        padding: 10,
        zIndex: 999
    },
    //chỉnh mau sac nut Back
    backText: {
        fontSize: 16,
        color: '#666',
        fontWeight: 'bold'
    },
    //chỉnh k/cach tiêu đề với khung đăng nhập
    headerSection: {
        alignItems: 'center',
        marginBottom: height * 0.03, // Cách form 3% chiều cao máy
    },
    welcomeText: {
        fontSize: 32,
        fontWeight: 'bold',
        color: '#1A1A1A',
        textAlign: 'center'
    },
    subText: {
        fontSize: 16,
        color: '#666',
        marginTop: 8,
        textAlign: 'center'
    },
    //hộp đăn gnhaajp
    form: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3
    },
    //k/cach ô email với pass
    inputContainer: { marginBottom: 16 },
    label: {
        fontSize: 14,
        fontWeight: '700',
        color: '#1A1A1A',
        marginBottom: 8
    },
    //chỉnh ô để gõ vào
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
        flexDirection: 'row', //để khỉ nằm ngang với ô nhập
        alignItems: 'center', //để căn giữa hàng ngang
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F3F5',
        paddingRight: 15,
    },
    inputPassword: {
        flex: 1, // để ô nhập mk chiếm hết chỗ trống, đẩy con mắt về cuối
        height: 52,
        paddingHorizontal: 15,
        color: '#000'
    },
    //chỉnh vị trí nút quên pass
    forgotBtn: { alignSelf: 'flex-end', marginBottom: 24 },
    forgotText: { color: '#006B3C', fontWeight: '700', fontSize: 13 },
    actionSection: { alignItems: 'center' },
    //chỉnh màu nút Sign In
    loginButton: {
        width: '100%',
        height: 55,
        backgroundColor: '#006B3C',
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center'
    },
    //chỉnh màu chuwx Sign In
    loginButtonText: {
        color: '#FFF',
        fontSize: 17,
        fontWeight: 'bold'
    },
    footer: {
        flexDirection: 'row',
        justifyContent: 'center',
        marginTop: height * 0.04, // Cách form 4% chiều cao máy
    },
    footerText: { color: '#666', fontSize: 15 },
    signUpText: { color: '#006B3C', fontWeight: 'bold', fontSize: 15 }
});

export default Login;