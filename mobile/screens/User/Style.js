import { StyleSheet, Dimensions } from 'react-native';

const { height } = Dimensions.get('window');

export default StyleSheet.create({
    container:       { flex: 1 },
    scrollContent: {
        flexGrow: 1,
        justifyContent: 'center',
        paddingHorizontal: 25,
        paddingTop: height * 0.08,
        paddingBottom: 40,
    },
    centerContainer: { width: '100%' },
    headerSection:   { alignItems: 'center', marginBottom: height * 0.03 },
    welcomeText:     { fontSize: 32, fontWeight: 'bold', color: '#1A1A1A', textAlign: 'center' },
    subText:         { fontSize: 16, color: '#666', marginTop: 8, textAlign: 'center' },

    form:     { borderRadius: 24, padding: 20, overflow: 'hidden' },
    input:    { marginBottom: 12, backgroundColor: '#F8F9FA' },
    loginBtn:        { marginTop: 4, borderRadius: 12 },
    loginBtnContent: { height: 52 },
    loginBtnLabel:   { fontSize: 16, fontWeight: 'bold' },
    forgotBtn:{ alignSelf: 'flex-end', marginBottom: 4, marginTop: -4 },

    footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: height * 0.04 },
    footerText: { color: '#666', fontSize: 15 },
    signUpText: { color: '#006B3C', fontWeight: 'bold', fontSize: 15 },
    resendRow:  { flexDirection: 'row', justifyContent: 'center', marginTop: 16 },
    resendText: { color: '#666', fontSize: 13 },

    // Register only
    avatarContainer: { alignItems: 'center', marginBottom: 16 },
    avatarImg:       { width: 90, height: 90, borderRadius: 45 },
    avatarPlaceholder: {
        width: 90, height: 90, borderRadius: 45,
        backgroundColor: '#F1F3F5',
        alignItems: 'center', justifyContent: 'center',
        borderWidth: 2, borderColor: '#DDD', borderStyle: 'dashed',
    },
    avatarHint: { fontSize: 10, color: '#999', marginTop: 4 },

    // Splash only
    splashContent: { flex: 1, padding: 25, justifyContent: 'space-between', paddingVertical: 40 },
    splashHeader:  { alignItems: 'center' },
    headerLine:    { width: 40, height: 4, backgroundColor: '#006B3C', marginTop: 5, borderRadius: 2 },
    imageContainer:{ alignItems: 'center', justifyContent: 'center', elevation: 5 },
    mainImage:     { width: 320, height: 320, borderRadius: 40 },
    textSection:   { alignItems: 'center' },
    splashTitle:   { fontSize: 42, fontWeight: '900', textAlign: 'center', color: '#1A1A1A', lineHeight: 48 },
    highlightText: { color: '#006B3C' },
    description:   { fontSize: 16, color: '#666', textAlign: 'center', marginTop: 15, paddingHorizontal: 10, lineHeight: 24 },
    splashFooter:  { width: '100%', alignItems: 'center' },
    signInContainer: { flexDirection: 'row', marginTop: 20 },
    splashFooterText: { color: '#666', fontSize: 15 },
    signInText:    { color: '#006B3C', fontWeight: 'bold', fontSize: 15 },
});
