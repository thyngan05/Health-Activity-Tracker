import { StyleSheet } from "react-native";


export default StyleSheet.create({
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
    }
});