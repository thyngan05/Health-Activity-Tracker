import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    ScrollView, ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import Apis, { endpoints } from '../../configs/Apis';
import G from '../../styles/Styles';
import S from './Style';

const ForgotPassword = () => {
    const navigation = useNavigation();

    const [step, setStep]               = useState(1);
    const [email, setEmail]             = useState('');
    const [otp, setOtp]                 = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPass, setConfirmPass] = useState('');
    const [showPass, setShowPass]       = useState(false);
    const [loading, setLoading]         = useState(false);
    const [err, setErr]                 = useState('');
    const [success, setSuccess]         = useState('');

    const handleError = (ex) => {
        setErr(ex.response?.data?.error || (!ex.response ? 'Không thể kết nối đến server!' : 'Vui lòng thử lại.'));
    };

    const sendOtp = async () => {
        if (!email.trim()) { setErr('Vui lòng nhập email!'); return; }
        setErr(''); setSuccess('');
        setLoading(true);
        try {
            await Apis.post(endpoints['forgot_password'], { email: email.trim() });
            setSuccess('OTP đã được gửi! Kiểm tra email của bạn.');
            setStep(2);
        } catch (ex) {
            handleError(ex);
        } finally {
            setLoading(false);
        }
    };

    const resetPassword = async () => {
        if (!otp.trim() || otp.length !== 6) { setErr('Mã OTP phải có 6 chữ số!'); return; }
        if (!newPassword || newPassword.length < 6) { setErr('Mật khẩu phải có ít nhất 6 ký tự!'); return; }
        if (newPassword !== confirmPass) { setErr('Mật khẩu xác nhận không khớp!'); return; }
        setErr(''); setSuccess('');
        setLoading(true);
        try {
            await Apis.post(endpoints['reset_password'], {
                email: email.trim(),
                otp: otp.trim(),
                new_password: newPassword,
            });
            setSuccess('Đặt lại mật khẩu thành công!');
            setTimeout(() => navigation.navigate('Login'), 1500);
        } catch (ex) {
            handleError(ex);
        } finally {
            setLoading(false);
        }
    };

    return (
        <GradientBackground>
            <SafeAreaView style={S.container}>
                <ScrollView contentContainerStyle={S.scrollContent} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                    <View style={S.centerContainer}>

                        <View style={S.headerSection}>
                            <Text style={S.welcomeText}>{step === 1 ? 'Quên Mật Khẩu' : 'Đặt Lại Mật Khẩu'}</Text>
                            <Text style={S.subText}>
                                {step === 1 ? 'Nhập email để nhận mã xác thực OTP' : `Nhập mã OTP đã gửi tới\n${email}`}
                            </Text>
                        </View>

                        <View style={S.form}>
                            {step === 1 ? (
                                <View style={S.inputContainer}>
                                    <Text style={S.label}>Email</Text>
                                    <View style={S.inputWrapper}>
                                        <MaterialCommunityIcons name="email-outline" size={20} color="#999" style={S.inputIcon} />
                                        <TextInput
                                            style={S.input}
                                            placeholder="example@email.com"
                                            placeholderTextColor="#999"
                                            value={email}
                                            onChangeText={setEmail}
                                            keyboardType="email-address"
                                            autoCapitalize="none"
                                        />
                                    </View>
                                </View>
                            ) : (
                                <>
                                    <View style={S.inputContainer}>
                                        <Text style={S.label}>Mã OTP (6 chữ số)</Text>
                                        <View style={S.inputWrapper}>
                                            <MaterialCommunityIcons name="shield-key-outline" size={20} color="#999" style={S.inputIcon} />
                                            <TextInput
                                                style={S.input}
                                                placeholder="123456"
                                                placeholderTextColor="#999"
                                                value={otp}
                                                onChangeText={setOtp}
                                                keyboardType="number-pad"
                                                maxLength={6}
                                            />
                                        </View>
                                    </View>

                                    <View style={S.inputContainer}>
                                        <Text style={S.label}>Mật Khẩu Mới</Text>
                                        <View style={S.inputWrapper}>
                                            <MaterialCommunityIcons name="lock-outline" size={20} color="#999" style={S.inputIcon} />
                                            <TextInput
                                                style={S.input}
                                                placeholder="••••••••"
                                                placeholderTextColor="#999"
                                                value={newPassword}
                                                onChangeText={setNewPassword}
                                                secureTextEntry={!showPass}
                                                autoCapitalize="none"
                                            />
                                            <TouchableOpacity onPress={() => setShowPass(!showPass)}>
                                                <MaterialCommunityIcons name={showPass ? 'eye' : 'eye-off'} size={20} color="#999" />
                                            </TouchableOpacity>
                                        </View>
                                    </View>

                                    <View style={S.inputContainer}>
                                        <Text style={S.label}>Xác Nhận Mật Khẩu</Text>
                                        <View style={S.inputWrapper}>
                                            <MaterialCommunityIcons name="lock-check-outline" size={20} color="#999" style={S.inputIcon} />
                                            <TextInput
                                                style={S.input}
                                                placeholder="••••••••"
                                                placeholderTextColor="#999"
                                                value={confirmPass}
                                                onChangeText={setConfirmPass}
                                                secureTextEntry={!showPass}
                                                autoCapitalize="none"
                                            />
                                        </View>
                                    </View>
                                </>
                            )}

                            {err     ? <Text style={S.errText}>{err}</Text>     : null}
                            {success ? <Text style={S.successText}>{success}</Text> : null}

                            <View style={S.actionSection}>
                                <TouchableOpacity
                                    style={[G.button, loading && S.disabled]}
                                    onPress={step === 1 ? sendOtp : resetPassword}
                                    disabled={loading}
                                >
                                    {loading
                                        ? <ActivityIndicator color="#FFF" />
                                        : <Text style={G.buttonText}>{step === 1 ? 'Gửi OTP' : 'Đặt Lại Mật Khẩu'}</Text>
                                    }
                                </TouchableOpacity>
                            </View>

                            {step === 2 && (
                                <View style={S.resendRow}>
                                    <Text style={S.resendText}>Không nhận được OTP? </Text>
                                    <TouchableOpacity onPress={sendOtp} disabled={loading}>
                                        <Text style={S.resendLink}>Gửi lại</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>

                        <View style={S.footer}>
                            <Text style={S.footerText}>Nhớ mật khẩu rồi? </Text>
                            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
                                <Text style={S.signUpText}>Đăng Nhập</Text>
                            </TouchableOpacity>
                        </View>

                    </View>
                </ScrollView>
            </SafeAreaView>
        </GradientBackground>
    );
};

export default ForgotPassword;
