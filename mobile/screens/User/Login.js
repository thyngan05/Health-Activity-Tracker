import React, { useState, useContext } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    KeyboardAvoidingView, Platform, ScrollView,
    TouchableWithoutFeedback, Keyboard, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import G from '../../styles/Styles';
import S from './Style';
import { MyUserContext } from '../../configs/Contexts';
import Apis, { endpoints, authApis } from '../../configs/Apis';
import AsyncStorage from '@react-native-async-storage/async-storage';

const Login = () => {
    const userInfo = [
        { field: 'username', label: 'Tên đăng nhập', icon: 'account-circle', placeholder: 'e.g. nguyenvana99' },
        { field: 'password', label: 'Mật khẩu',      icon: 'lock',           placeholder: '••••••••', secureTextEntry: true },
    ];

    const [user, setUser] = useState({});
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const [secureFields, setSecureFields] = useState({ password: true });
    const navigation = useNavigation();
    const [, dispatch] = useContext(MyUserContext);

    const validate = () => {
        for (var i of userInfo)
            if (!(i.field in user) || !user[i.field]) {
                setErr(`Vui lòng nhập ${i.label}!`);
                return false;
            }
        return true;
    };

    const login = async () => {
        if (!validate()) return;
        setErr('');
        try {
            setLoading(true);

            let res = await Apis.post(endpoints['login'], { ...user });
            const token = res.data.access_token;

            try { await AsyncStorage.setItem('token', token); } catch (_) {}

            let u = await authApis(token).get(endpoints['current_user']);
            dispatch({ type: 'LOGIN', payload: { token, user: u.data } });
        } catch (ex) {
            const errCode = ex.response?.data?.error;
            if (errCode === 'invalid_grant')
                setErr('Tài khoản không tồn tại hoặc mật khẩu không đúng!');
            else if (errCode === 'invalid_client')
                setErr('Lỗi cấu hình hệ thống, vui lòng liên hệ admin!');
            else if (!ex.response)
                setErr('Không thể kết nối đến server!');
            else
                setErr('Đăng nhập thất bại, vui lòng thử lại!');
        } finally {
            setLoading(false);
        }
    };

    const toggleSecure = (field) => {
        setSecureFields(prev => ({ ...prev, [field]: !prev[field] }));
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

                                    <View style={S.form}>
                                        {userInfo.map((item) => (
                                            <View key={item.field} style={S.inputContainer}>
                                                <Text style={S.label}>{item.label}</Text>
                                                <View style={S.inputWrapper}>
                                                    <MaterialCommunityIcons
                                                        name={item.icon}
                                                        size={20}
                                                        color="#999"
                                                        style={S.inputIcon}
                                                    />
                                                    <TextInput
                                                        style={S.input}
                                                        placeholder={item.placeholder || ''}
                                                        placeholderTextColor="#999"
                                                        value={user[item.field] || ''}
                                                        onChangeText={(v) => setUser({ ...user, [item.field]: v })}
                                                        secureTextEntry={item.secureTextEntry ? secureFields[item.field] : false}
                                                        keyboardType={item.keyboardType || 'default'}
                                                        autoCapitalize="none"
                                                    />
                                                    {item.secureTextEntry && (
                                                        <TouchableOpacity onPress={() => toggleSecure(item.field)}>
                                                            <MaterialCommunityIcons
                                                                name={secureFields[item.field] ? 'eye-off' : 'eye'}
                                                                size={20}
                                                                color="#999"
                                                            />
                                                        </TouchableOpacity>
                                                    )}
                                                </View>
                                            </View>
                                        ))}

                                        <TouchableOpacity
                                            style={S.forgotBtn}
                                            onPress={() => navigation.navigate('ForgotPassword')}
                                        >
                                            <Text style={S.forgotText}>Quên mật khẩu?</Text>
                                        </TouchableOpacity>

                                        {!!err && <Text style={S.errText}>{err}</Text>}

                                        <View style={S.actionSection}>
                                            <TouchableOpacity
                                                style={[G.button, loading && S.disabled]}
                                                onPress={login}
                                                disabled={loading}
                                            >
                                                {loading
                                                    ? <ActivityIndicator color="#FFF" />
                                                    : <Text style={G.buttonText}>Đăng Nhập</Text>
                                                }
                                            </TouchableOpacity>
                                        </View>
                                    </View>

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
