import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, HelperText, Surface } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import GradientBackground from '../../components/GradientBackground';
import Apis, { endpoints } from '../../configs/Apis';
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
        } catch (ex) { handleError(ex); }
        finally { setLoading(false); }
    };

    const resetPassword = async () => {
        if (!otp.trim() || otp.length !== 6) { setErr('Mã OTP phải có 6 chữ số!'); return; }
        if (!newPassword || newPassword.length < 6) { setErr('Mật khẩu phải có ít nhất 6 ký tự!'); return; }
        if (newPassword !== confirmPass) { setErr('Mật khẩu xác nhận không khớp!'); return; }
        setErr(''); setSuccess('');
        setLoading(true);
        try {
            await Apis.post(endpoints['reset_password'], { email: email.trim(), otp: otp.trim(), new_password: newPassword });
            setSuccess('Đặt lại mật khẩu thành công!');
            setTimeout(() => navigation.navigate('Login'), 1500);
        } catch (ex) { handleError(ex); }
        finally { setLoading(false); }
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

                        <Surface style={S.form} elevation={2}>
                            {step === 1 ? (
                                <TextInput
                                    label="Email"
                                    value={email}
                                    onChangeText={setEmail}
                                    left={<TextInput.Icon icon="email-outline" />}
                                    keyboardType="email-address"
                                    autoCapitalize="none"
                                    mode="outlined"
                                    style={S.input}
                                />
                            ) : (
                                <>
                                    <TextInput
                                        label="Mã OTP (6 chữ số)"
                                        value={otp}
                                        onChangeText={setOtp}
                                        left={<TextInput.Icon icon="shield-key-outline" />}
                                        keyboardType="number-pad"
                                        maxLength={6}
                                        mode="outlined"
                                        style={S.input}
                                    />
                                    <TextInput
                                        label="Mật Khẩu Mới"
                                        value={newPassword}
                                        onChangeText={setNewPassword}
                                        left={<TextInput.Icon icon="lock-outline" />}
                                        right={<TextInput.Icon icon={showPass ? 'eye-off' : 'eye'} onPress={() => setShowPass(!showPass)} />}
                                        secureTextEntry={!showPass}
                                        autoCapitalize="none"
                                        mode="outlined"
                                        style={S.input}
                                    />
                                    <TextInput
                                        label="Xác Nhận Mật Khẩu"
                                        value={confirmPass}
                                        onChangeText={setConfirmPass}
                                        left={<TextInput.Icon icon="lock-check-outline" />}
                                        secureTextEntry={!showPass}
                                        autoCapitalize="none"
                                        mode="outlined"
                                        style={S.input}
                                    />
                                </>
                            )}

                            <HelperText type="error" visible={!!err}>{err}</HelperText>
                            <HelperText type="info" visible={!!success} style={{ color: '#006B3C' }}>{success}</HelperText>

                            <Button
                                mode="contained"
                                onPress={step === 1 ? sendOtp : resetPassword}
                                loading={loading}
                                disabled={loading}
                                style={S.loginBtn}
                                contentStyle={{ height: 52 }}
                            >
                                {step === 1 ? 'Gửi OTP' : 'Đặt Lại Mật Khẩu'}
                            </Button>

                            {step === 2 && (
                                <View style={S.resendRow}>
                                    <Text style={S.resendText}>Không nhận được OTP? </Text>
                                    <TouchableOpacity onPress={sendOtp} disabled={loading}>
                                        <Text style={S.signUpText}>Gửi lại</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </Surface>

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
