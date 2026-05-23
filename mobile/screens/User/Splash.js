import React from 'react';
import { View, Text, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Button } from 'react-native-paper';
import SplashImg from '../../assets/images/splash-icon.png';
import GradientBackground from '../../components/GradientBackground';
import G from '../../styles/Styles';
import S from './Style';

const Splash = () => {
    const navigation = useNavigation();

    return (
        <GradientBackground>
            <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
                <View style={S.splashContent}>

                    <View style={S.splashHeader}>
                        <Text style={G.brandName}>
                            HEALTH<Text style={{ color: '#1A1A1A' }}>TRACK</Text>
                        </Text>
                        <View style={S.headerLine} />
                    </View>

                    <View style={S.imageContainer}>
                        <Image
                            source={SplashImg}
                            style={S.mainImage}
                            resizeMode="cover"
                        />
                    </View>

                    <View style={S.textSection}>
                        <Text style={S.splashTitle}>
                            Tiếp Sức Cho {"\n"}
                            <Text style={S.highlightText}>Phiên Bản Tốt Nhất</Text>
                        </Text>
                        <Text style={S.description}>
                            Theo dõi dinh dưỡng, vận động và phục hồi trong một ứng dụng đơn giản và đẹp mắt.
                        </Text>
                    </View>

                    <View style={S.splashFooter}>
                        <Button
                            mode="contained"
                            onPress={() => navigation.navigate('Login')}
                            style={S.loginBtn}
                            contentStyle={S.loginBtnContent}
                            labelStyle={S.loginBtnLabel}
                        >
                            Bắt Đầu
                        </Button>
                    </View>

                </View>
            </SafeAreaView>
        </GradientBackground>
    );
}

export default Splash;