import { StyleSheet } from 'react-native';

export default StyleSheet.create({
    // Header
    header: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 8,
        backgroundColor: '#FFF',
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F5',
    },
    headerTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#1A1A1A',
    },

    // Filter tabs
    filterRow: {
        flexDirection: 'row',
        backgroundColor: '#FFF',
        paddingHorizontal: 16,
        paddingBottom: 12,
        gap: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F3F5',
    },
    filterTab: {
        paddingVertical: 6,
        paddingHorizontal: 16,
        borderRadius: 20,
        borderWidth: 1.5,
        borderColor: '#E0E0E0',
        backgroundColor: '#FAFAFA',
    },
    filterTabActive: {
        borderColor: '#006B3C',
        backgroundColor: '#E6F4EA',
    },
    filterTabText: {
        fontSize: 13,
        color: '#666',
        fontWeight: '500',
    },
    filterTabTextActive: {
        color: '#006B3C',
        fontWeight: '700',
    },

    // Notification card
    notifCard: {
        backgroundColor: '#FFF',
        borderRadius: 16,
        padding: 14,
        marginBottom: 10,
        elevation: 1,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    notifCardUnread: {
        borderColor: '#B2DFDB',
        backgroundColor: '#F9FFFD',
        elevation: 2,
    },
    notifRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    iconWrap: {
        width: 44,
        height: 44,
        borderRadius: 22,
        alignItems: 'center',
        justifyContent: 'center',
    },
    notifContent: {
        flex: 1,
    },
    notifTitleRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    notifTitle: {
        flex: 1,
        fontSize: 14,
        color: '#333',
        fontWeight: '400',
    },
    notifTitleBold: {
        fontWeight: '700',
        color: '#1A1A1A',
    },
    unreadDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#006B3C',
    },
    notifMeta: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 8,
        marginTop: 5,
    },
    typeBadge: {
        paddingHorizontal: 8,
        paddingVertical: 2,
        borderRadius: 8,
    },
    typeBadgeText: {
        fontSize: 10,
        fontWeight: '600',
    },
    timeText: {
        fontSize: 11,
        color: '#AAA',
    },

    // Body (expanded)
    bodyWrap: {
        marginTop: 12,
        paddingTop: 12,
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingLeft: 56,
    },
    bodyText: {
        fontSize: 14,
        color: '#444',
        lineHeight: 20,
    },

    // Empty state
    emptyContainer: {
        flex: 1,
    },
    emptyState: {
        alignItems: 'center',
        paddingTop: 80,
        paddingHorizontal: 30,
    },
    emptyTitle: {
        fontSize: 16,
        fontWeight: '600',
        color: '#999',
        marginTop: 16,
        textAlign: 'center',
    },
    emptyDesc: {
        fontSize: 13,
        color: '#BBB',
        marginTop: 6,
        textAlign: 'center',
    },
});
