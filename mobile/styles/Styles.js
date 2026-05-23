import { StyleSheet, Platform, StatusBar } from 'react-native';

const GlobalStyles = StyleSheet.create({
    // ─── Container ───────────────────────────────────────────
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA',
    },
    safeArea: {
        flex: 1,
        backgroundColor: '#F8F9FA',
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0,
    },
    flex1: { flex: 1 },

    // ─── Layout ──────────────────────────────────────────────
    row:         { flexDirection: 'row' },
    rowCenter:   { flexDirection: 'row', alignItems: 'center' },
    rowBetween:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    center:      { alignItems: 'center', justifyContent: 'center' },
    pH20:        { paddingHorizontal: 20 },
    pH16:        { paddingHorizontal: 16 },
    pV12:        { paddingVertical: 12 },

    // ─── Typography ──────────────────────────────────────────
    bold:          { fontWeight: 'bold' },
    textPrimary:   { color: '#1A1A1A' },
    textSecondary: { color: '#666' },
    textGreen:     { color: '#006B3C' },
    textRed:       { color: '#D93025' },
    text12: { fontSize: 12 },
    text14: { fontSize: 14 },
    text16: { fontSize: 16 },
    text18: { fontSize: 18 },
    text20: { fontSize: 20 },

    // ─── Avatar ──────────────────────────────────────────────
    avatar:   { width: 80,  height: 80,  borderRadius: 40 },
    avatarSm: { width: 40,  height: 40,  borderRadius: 20 },
    avatarLg: { width: 100, height: 100, borderRadius: 50 },

    // ─── Brand ───────────────────────────────────────────────
    brandName: {
        fontSize: 28,
        fontWeight: '900',
        color: '#006B3C',
        letterSpacing: 3,
        textTransform: 'uppercase',
    },

    // ─── TextInput (Paper) ───────────────────────────────────
    textInput:        { backgroundColor: '#F8F9FA', borderRadius: 20 },
    textInputOutline: { borderRadius: 20 },

    // ─── Shared Screen Patterns ──────────────────────────────
    subHeader:     { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#FFF' },
    backBtn:       { flexDirection: 'row', alignItems: 'center' },
    scrollContent: { paddingHorizontal: 20, paddingBottom: 20 },
    divider:       { borderBottomWidth: 1, borderBottomColor: '#F1F3F5' },
});

export { GlobalStyles };
export default GlobalStyles;
