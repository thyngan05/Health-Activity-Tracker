import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity,
    KeyboardAvoidingView, Platform, ScrollView,
    TouchableWithoutFeedback, Keyboard, Image, ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import * as ImgPicker from 'expo-image-picker';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import GradientBackground from '../../components/GradientBackground';
import G from '../../styles/Styles';
import S from './Style';
import Apis, { endpoints } from '../../configs/Apis';

const Register = () => {
    const userInfo = [
        { field: 'first_name', label: 'Tên',                icon: 'account',        placeholder: 'e.g. An' },
        { field: 'last_name',  label: 'Họ và tên lót',      icon: 'account',        placeholder: 'e.g. Nguyễn Văn' },
        { field: 'username',   label: 'Tên đăng nhập',      icon: 'account-circle', placeholder: 'e.g. nguyenvana99' },
        { field: 'email',      label: 'Email',              icon: 'email',          placeholder: 'example@gmail.com', keyboardType: 'email-address' },
        { field: 'phone',      label: 'Số điện thoại',      icon: 'phone',          placeholder: '0912345678', keyboardType: 'phone-pad' },
        { field: 'password',   label: 'Mật khẩu',           icon: 'eye',            placeholder: '••••••••', secureTextEntry: true },
        { field: 'confirm',    label: 'Xác nhận mật khẩu', icon: 'eye',            placeholder: '••••••••', secureTextEntry: true },
    ];

    const [user, setUser] = useState({});
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const [secureFields, setSecureFields] = useState({ password: true, confirm: true });
    const nav = useNavigation();

    const picker = async () => {
        let { status } = await ImgPicker.requestMediaLibraryPermissionsAsync();
        if (status !== 'granted') {
            alert("Quyền truy cập bị từ chối!");
        } else {
            const result = await ImgPicker.launchImageLibraryAsync({
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.5,
            });
            if (!result.canceled)
                setUser({ ...user, avatar: result.assets[0] });
        }
    };

    const validate = () => {
        for (var i of userInfo)
            if (!(i.field in user) || !user[i.field]) {
                setErr(`Vui lòng nhập ${i.label}!`);
                return false;
            }
        if (user.password !== user.confirm) {
            setErr("Mật khẩu không khớp!");
            return false;
        }
        return true;
    };

    const register = async () => {
        if (!validate()) return;
        setErr('');
        try {
            setLoading(true);
            let form = new FormData();
            for (let key of Object.keys(user)) {
                if (key !== 'confirm') {
                    if (key === 'avatar') {
                        form.append('avatar', {
                            uri: user.avatar.uri,
                            name: user.avatar.fileName || 'avatar.jpg',
                            type: 'image/jpeg',
                        });
                    } else {
                        form.append(key, user[key]);
                    }
                }
            }
            let res = await Apis.post(endpoints['register'], form, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            if (res.status === 201)
                nav.navigate('Login');
        } catch (ex) {
            const data = ex.response?.data;
            if (data) {
                const firstField = Object.keys(data)[0];
                setErr(Array.isArray(data[firstField]) ? data[firstField][0] : JSON.stringify(data));
            } else if (!ex.response) {
                setErr('Không thể kết nối đến server!');
            } else {
                setErr('Đăng ký thất bại, vui lòng thử lại!');
            }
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
                                        <Text style={S.welcomeText}>Tạo Tài Khoản</Text>
                                        <Text style={S.subText}>Tham gia HealthTrack ngay hôm nay</Text>
                                    </View>

                                    <View style={S.form}>
                                        <TouchableOpacity style={S.avatarContainer} onPress={picker}>
                                            {user.avatar ? (
                                                <Image source={{ uri: user.avatar.uri }} style={S.avatarImg} />
                                            ) : (
                                                <View style={S.avatarPlaceholder}>
                                                    <MaterialCommunityIcons name="camera-plus" size={32} color="#999" />
                                                    <Text style={S.avatarHint}>Tải ảnh lên</Text>
                                                </View>
                                            )}
                                        </TouchableOpacity>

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

                                        {!!err && <Text style={S.errText}>{err}</Text>}

                                        <TouchableOpacity
                                            style={[G.button, loading && S.disabled]}
                                            onPress={register}
                                            disabled={loading}
                                        >
                                            {loading
                                                ? <ActivityIndicator color="#FFF" />
                                                : <Text style={G.buttonText}>Đăng Ký</Text>
                                            }
                                        </TouchableOpacity>
                                    </View>

                                    <View style={S.footer}>
                                        <Text style={S.footerText}>Đã có tài khoản? </Text>
                                        <TouchableOpacity onPress={() => nav.navigate('Login')}>
                                            <Text style={S.signUpText}>Đăng Nhập</Text>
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

export default Register;
