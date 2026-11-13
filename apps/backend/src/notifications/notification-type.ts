export const NotificationType = {
    FRIEND_REQUEST: 'FRIEND_REQUEST',
    FRIEND_ACCEPTED: 'FRIEND_ACCEPTED',
    EVENT_INVITATION: 'EVENT_INVITATION',
    EVENT_UPDATED: 'EVENT_UPDATED',
    EVENT_DELETED: 'EVENT_DELETED',
    EVENT_REMOVED: 'EVENT_REMOVED',
    EVENT_JOINED: 'EVENT_JOINED'
} as const;

export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];