import { StyleSheet, Platform, StatusBar } from "react-native";


const GlobalStyles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8F9FA'
    },
    // mấy cái nút xanh lá
    button: {
        backgroundColor: '#006B3C',
        height: 55,
        borderRadius: 12,
        justifyContent: 'center',
        alignItems: 'center',
        width: '100%'
    },
    buttonText: {
        color: '#FFF',
        fontSize: 17,
        fontWeight: 'bold'
    },
    // chữ HEALTHTRACK đầu trang
    brandName: {
        fontSize: 28,
        fontWeight: '900',
        color: '#006B3C',
        letterSpacing: 3,
        textTransform: 'uppercase'
    },
    // avatar ở trang Home
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40
    },

    safeArea: {
        flex: 1,
        backgroundColor: '#F8F9FA', // Màu nền chung của app
        paddingTop: Platform.OS === 'android' ? StatusBar.currentHeight : 0
    }
});
// 2. BÍ QUYẾT LÀ ĐÂY: Xuất ra bằng cả 2 cách luôn!
export { GlobalStyles };      // Cho mấy trang mới xài kiểu có ngoặc nhọn { GlobalStyles }
export default GlobalStyles;  // Cho mấy trang cũ xài kiểu không ngoặc nhọn