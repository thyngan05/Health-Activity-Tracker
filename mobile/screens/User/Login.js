import React, { useState, useContext } from 'react';
import { View, Text, KeyboardAvoidingView, Platform, ScrollView, TouchableWithoutFeedback, Keyboard, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { TextInput, Button, HelperText, Surface } from 'react-native-paper';
import { useNavigation } from '@react-navigation/native';
import GradientBackground from '../../components/GradientBackground';
import G from '../../styles/Styles';
import S from './Style';
import { MyUserContext } from '../../configs/Contexts';
import Apis, { endpoints, authApis } from '../../configs/Apis';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Login = () => {
    const [user, setUser] = useState({});
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const [showPass, setShowPass] = useState(false);
    const navigation = useNavigation();
    const [, dispatch] = useContext(MyUserContext);

    const validate = () => {
        if (!user.username) { setErr('Vui lòng nhập tên đăng nhập!'); return false; }
        if (!user.password) { setErr('Vui lòng nhập mật khẩu!'); return false; }
        return true;
    };

    const login = async () => {
        if (!validate()) return;
        setErr('');
        try {
            setLoading(true);
            let res = await Apis.post(endpoints['login'], { ...user });
            const token        = res.data.access_token;
            const refreshToken = res.data.refresh_token;
            try {
                await AsyncStorage.setItem('token',         token);
                await AsyncStorage.setItem('refresh_token', refreshToken);
            }
            catch (ex) { console.error('Loi AsyncStorage:', ex); }
            let u = await authApis(token).get(endpoints['current_user']);
            dispatch({ type: 'LOGIN', payload: { token, user: u.data } });
            if (u.data.avatar) dispatch({ type: 'SET_AVATAR', payload: u.data.avatar });
        } catch (ex) {
            const errCode = ex.response?.data?.error;
            if (errCode === 'invalid_grant') setErr('Tài khoản không tồn tại hoặc mật khẩu không đúng!');
            else if (errCode === 'invalid_client') setErr('Lỗi cấu hình hệ thống, vui lòng liên hệ admin!');
            else if (!ex.response) {
                console.info(ex)
                setErr('Không thể kết nối đến server!');
            }
                
            else setErr('Đăng nhập thất bại, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    return (
        <GradientBackground>
            <SafeAreaView style={S.container}>
                <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
                    <View style={{ flex: 1 }}>
                        <KeyboardAvoidingView
                            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                            style={{ flex: 1 }}
                            keyboardVerticalOffset={Platform.OS === 'android' ? -50 : 0}
                        >
                            <ScrollView
                                contentContainerStyle={S.scrollContent}
                                showsVerticalScrollIndicator={false}
                                keyboardShouldPersistTaps="handled"
                                bounces={false}
                            >
                                <View style={S.centerContainer}>
                                    <View style={S.headerSection}>
                                        <Text style={S.welcomeText}>Chào Mừng Trở Lại!</Text>
                                        <Text style={S.subText}>Đăng nhập để tiếp tục</Text>
                                    </View>

                                    <Surface style={S.form} elevation={2}>
                                        <TextInput
                                            label="Tên đăng nhập"
                                            value={user.username || ''}
                                            onChangeText={v => setUser({ ...user, username: v })}
                                            left={<TextInput.Icon icon="account-circle" />}
                                            mode="outlined"
                                            autoCapitalize="none"
                                            style={[G.textInput, S.input]}
                                            outlineStyle={G.textInputOutline}
                                        />
                                        <TextInput
                                            label="Mật khẩu"
                                            value={user.password || ''}
                                            onChangeText={v => setUser({ ...user, password: v })}
                                            left={<TextInput.Icon icon="lock" />}
                                            right={<TextInput.Icon icon={showPass ? 'eye-off' : 'eye'} onPress={() => setShowPass(!showPass)} />}
                                            secureTextEntry={!showPass}
                                            mode="outlined"
                                            autoCapitalize="none"
                                            style={[G.textInput, S.input]}
                                            outlineStyle={G.textInputOutline}
                                        />

                                        <Button
                                            mode="text"
                                            onPress={() => navigation.navigate('ForgotPassword')}
                                            style={S.forgotBtn}
                                            labelStyle={{ color: '#006B3C' }}
                                        >
                                            Quên mật khẩu?
                                        </Button>

                                        <HelperText type="error" visible={!!err} style={{ marginBottom: 4 }}>
                                            {err}
                                        </HelperText>

                                        <Button
                                            mode="contained"
                                            onPress={login}
                                            loading={loading}
                                            disabled={loading}
                                            style={S.loginBtn}
                                            contentStyle={S.loginBtnContent}
                                            labelStyle={S.loginBtnLabel}
                                        >
                                            Đăng Nhập
                                        </Button>
                                    </Surface>

                                    <View style={S.footer}>
                                        <Text style={S.footerText}>Chưa có tài khoản? </Text>
                                        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                                            <Text style={S.signUpText}>Đăng Ký</Text>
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

export default Login;
