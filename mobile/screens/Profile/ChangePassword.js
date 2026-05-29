import React, { useState, useContext } from 'react';
import { View, Alert, ScrollView } from 'react-native';
import { TextInput, Button, Text, HelperText } from 'react-native-paper';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { authApis, endpoints } from '../../configs/Apis';
import { MyUserContext } from '../../configs/Contexts';
import G from '../../styles/Styles';
import S from './Style';

const ChangePassword = () => {
    const navigation = useNavigation();
    const [{ token }] = useContext(MyUserContext);

    const [form, setForm] = useState({ old_pass: '', new_pass: '', confirm: '' });
    const [show, setShow] = useState({ old: false, new: false, confirm: false });
    const [saving, setSaving] = useState(false);
    const [err, setErr] = useState('');

    const set = (k, v) => setForm(f => ({ ...f, [k]: v }));
    const toggleShow = (k) => setShow(s => ({ ...s, [k]: !s[k] }));

    const submit = async () => {
        setErr('');
        if (!form.old_pass || !form.new_pass || !form.confirm) {
            setErr('Vui lòng điền đầy đủ thông tin.');
            return;
        }
        if (form.new_pass !== form.confirm) {
            setErr('Mật khẩu mới không khớp.');
            return;
        }
        if (form.new_pass.length < 6) {
            setErr('Mật khẩu mới phải ít nhất 6 ký tự.');
            return;
        }
        setSaving(true);
        try {
            await authApis(token).patch(endpoints['change_password'], {
                old_pass: form.old_pass,
                new_pass: form.new_pass,
            });
            Alert.alert('Thành công', 'Đổi mật khẩu thành công!', [
                { text: 'OK', onPress: () => navigation.goBack() },
            ]);
        } catch (ex) {
            const msg = ex.response?.data?.non_field_errors?.[0]
                || ex.response?.data?.old_pass?.[0]
                || ex.response?.data?.new_pass?.[0]
                || 'Đổi mật khẩu thất bại, vui lòng thử lại.';
            setErr(msg);
        } finally {
            setSaving(false);
        }
    };

    return (
        <SafeAreaView style={S.screen}>
            <View style={S.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <MaterialCommunityIcons name="arrow-left" size={24} color="#333" />
                </TouchableOpacity>
                <Text style={S.title}>Đổi Mật Khẩu</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={S.body} keyboardShouldPersistTaps="handled">
                <TextInput
                    label="Mật khẩu hiện tại *"
                    value={form.old_pass}
                    onChangeText={v => set('old_pass', v)}
                    mode="outlined"
                    secureTextEntry={!show.old}
                    left={<TextInput.Icon icon="lock-outline" />}
                    right={<TextInput.Icon icon={show.old ? 'eye-off' : 'eye'} onPress={() => toggleShow('old')} />}
                    style={G.textInput}
                    outlineStyle={G.textInputOutline}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <TextInput
                    label="Mật khẩu mới *"
                    value={form.new_pass}
                    onChangeText={v => set('new_pass', v)}
                    mode="outlined"
                    secureTextEntry={!show.new}
                    left={<TextInput.Icon icon="lock-plus-outline" />}
                    right={<TextInput.Icon icon={show.new ? 'eye-off' : 'eye'} onPress={() => toggleShow('new')} />}
                    style={G.textInput}
                    outlineStyle={G.textInputOutline}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <TextInput
                    label="Xác nhận mật khẩu mới *"
                    value={form.confirm}
                    onChangeText={v => set('confirm', v)}
                    mode="outlined"
                    secureTextEntry={!show.confirm}
                    left={<TextInput.Icon icon="lock-check-outline" />}
                    right={<TextInput.Icon icon={show.confirm ? 'eye-off' : 'eye'} onPress={() => toggleShow('confirm')} />}
                    style={G.textInput}
                    outlineStyle={G.textInputOutline}
                    autoCapitalize="none"
                    autoCorrect={false}
                />

                <HelperText type="error" visible={!!err}>{err}</HelperText>

                <Button
                    mode="contained"
                    onPress={submit}
                    loading={saving}
                    disabled={saving}
                    style={S.btn}
                    contentStyle={{ height: 50 }}
                >
                    Cập Nhật Mật Khẩu
                </Button>
            </ScrollView>
        </SafeAreaView>
    );
};

export default ChangePassword;
