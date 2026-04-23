import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, SafeAreaView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import SplashImg from '../assets/images/splash-icon.png';
import { LinearGradient } from 'expo-linear-gradient';

const Splash = () => {
    const navigation = useNavigation();

    return (
        <LinearGradient
            colors={['#4facfe', '#ffffff']}
            style={{ flex: 1 }}
        >
            <SafeAreaView style={{ flex: 1, backgroundColor: 'transparent' }}>
                <View style={styles.content}>

                    {/* Chữ đầu của trang */}
                    <View style={styles.header}>
                        <Text style={styles.brandName}>
                            HEALTH<Text style={{ color: '#1A1A1A' }}>TRACK</Text>
                        </Text>
                        <View style={styles.headerLine} />
                    </View>

                    {/* Hinh ở giữa màn hình */}
                    <View style={styles.imageContainer}>
                        <Image
                            source={SplashImg}
                            style={styles.mainImage}
                            resizeMode="cover"
                        />
                    </View>

                    {/* Phần text ở giữa mh, dưới logo */}
                    <View style={styles.textSection}>
                        <Text style={styles.title}>
                            Fuel Your {"\n"}
                            <Text style={styles.highlightText}>Best Self</Text>
                        </Text>
                        <Text style={styles.description}>
                            Track nutrition, movement, and recovery in one beautifully simple place.
                        </Text>
                    </View>

                    {/* Các nút bấm */}
                    <View style={styles.footer}>
                        {/* Khi bấm vào thì dẫn đến trang Login */}
                        <TouchableOpacity
                            style={styles.button}
                            onPress={() => navigation.navigate('Login')}
                        >
                            <Text style={styles.buttonText}>Get Started  →</Text>
                        </TouchableOpacity>
                    </View>

                </View>
            </SafeAreaView>
        </LinearGradient>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1
    },
    content: {
        flex: 1,
        padding: 25,
        justifyContent: 'space-between',
        paddingVertical: 40
    },
    header: {
        alignItems: 'center'
    },
    brandName: {
        fontSize: 28,
        fontWeight: '900',
        color: '#006B3C',
        letterSpacing: 3,
        textTransform: 'uppercase'
    },
    headerLine: {
        width: 40,
        height: 4,
        backgroundColor: '#006B3C',
        marginTop: 5,
        borderRadius: 2
    },
    imageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    mainImage: {
        width: 320,
        height: 320,
        borderRadius: 40
    },
    textSection: {
        alignItems: 'center'
    },
    title: {
        fontSize: 42,
        fontWeight: '900',
        textAlign: 'center',
        color: '#1A1A1A',
        lineHeight: 48
    },
    highlightText: {
        color: '#006B3C'
    },
    description: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginTop: 15,
        paddingHorizontal: 10,
        lineHeight: 24
    },
    footer: {
        width: '100%',
        alignItems: 'center'
    },
    button: {
        width: '100%',
        height: 60,
        backgroundColor: '#006B3C',
        borderRadius: 15,
        justifyContent: 'center',
        alignItems: 'center'
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold'
    },
    signInContainer: {
        flexDirection: 'row',
        marginTop: 20
    },
    footerText: {
        color: '#666',
        fontSize: 15
    },
    signInText: {
        color: '#006B3C',
        fontWeight: 'bold',
        fontSize: 15
    }
});

export default Splash;