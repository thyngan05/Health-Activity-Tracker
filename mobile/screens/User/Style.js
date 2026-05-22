import { StyleSheet, Dimensions } from 'react-native';

const { height } = Dimensions.get('window');

export default StyleSheet.create({
    container:       { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 25,
        paddingTop: height * 0.1,
        paddingBottom: 40,
    },
    centerContainer: { width: '100%' },
    headerSection:   { alignItems: 'center', marginBottom: height * 0.03 },
    welcomeText:     { fontSize: 32, fontWeight: 'bold', color: '#1A1A1A', textAlign: 'center' },
    subText:         { fontSize: 16, color: '#666', marginTop: 8, textAlign: 'center' },

    form: {
        backgroundColor: '#FFF',
        borderRadius: 24,
        padding: 24,
        shadowColor: '#000',
        shadowOpacity: 0.05,
        shadowRadius: 15,
        elevation: 3,
    },

    inputContainer: { marginBottom: 14 },
    label:          { fontSize: 13, fontWeight: '700', color: '#1A1A1A', marginBottom: 6 },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#F1F3F5',
        paddingHorizontal: 12,
    },
    inputIcon: { marginRight: 8 },
    input:     { flex: 1, height: 48, color: '#000', fontSize: 14 },

    errText:  { color: '#D93025', fontSize: 13, textAlign: 'center', marginBottom: 10 },
    disabled: { opacity: 0.6 },

    footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: height * 0.04 },
    footerText: { color: '#666', fontSize: 15 },
    signUpText: { color: '#006B3C', fontWeight: 'bold', fontSize: 15 },

    // Avatar (Register only)
    avatarContainer: { alignItems: 'center', marginBottom: 20 },
    avatarImg:       { width: 90, height: 90, borderRadius: 45 },
    avatarPlaceholder: {
        width: 90, height: 90, borderRadius: 45,
        backgroundColor: '#F1F3F5',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#DDD', borderStyle: 'dashed',
    },
    avatarHint: { fontSize: 10, color: '#999', marginTop: 4 },

    // Login only
    forgotBtn:     { alignSelf: 'flex-end', marginBottom: 20 },
    forgotText:    { color: '#006B3C', fontWeight: '700', fontSize: 13 },
    actionSection: { alignItems: 'center' },

    // ForgotPassword only
    successText:   { color: '#006B3C', fontSize: 13, textAlign: 'center', marginBottom: 10 },
    resendRow:     { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
    resendText:    { color: '#666', fontSize: 13 },
    resendLink:    { color: '#006B3C', fontWeight: '700', fontSize: 13 },

    // Splash only
    splashContent: {
        flex: 1,
        padding: 25,
        justifyContent: 'space-between',
        paddingVertical: 40,
    },
    splashHeader:    { alignItems: 'center' },
    headerLine: {
        width: 40,
        height: 4,
        backgroundColor: '#006B3C',
        marginTop: 5,
        borderRadius: 2,
    },
    imageContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.1,
        shadowRadius: 10,
        elevation: 5,
    },
    mainImage:       { width: 320, height: 320, borderRadius: 40 },
    textSection:     { alignItems: 'center' },
    splashTitle: {
        fontSize: 42,
        fontWeight: '900',
        textAlign: 'center',
        color: '#1A1A1A',
        lineHeight: 48,
    },
    highlightText:   { color: '#006B3C' },
    description: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginTop: 15,
        paddingHorizontal: 10,
        lineHeight: 24,
    },
    splashFooter:    { width: '100%', alignItems: 'center' },
    signInContainer: { flexDirection: 'row', marginTop: 20 },
    splashFooterText: { color: '#666', fontSize: 15 },
    signInText:      { color: '#006B3C', fontWeight: 'bold', fontSize: 15 },
});
