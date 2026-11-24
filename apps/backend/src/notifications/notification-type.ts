export const NotificationType = {
    FRIEND_REQUEST: 'FRIEND_REQUEST',
    FRIEND_ACCEPTED: 'FRIEND_ACCEPTED',
    EVENT_INVITATION: 'EVENT_INVITATION',
    EVENT_UPDATED: 'EVENT_UPDATED',
    EVENT_DELETED: 'EVENT_DELETED',
    EVENT_REMOVED: 'EVENT_REMOVED',
    EVENT_JOINED: 'EVENT_JOINED',
    GROUP_ADDED: 'GROUP_ADDED',
    GROUP_REMOVED: 'GROUP_REMOVED',
    GROUP_DELETED: 'GROUP_DELETED',
    GROUP_EVENT_CREATED: 'GROUP_EVENT_CREATED',
} as const;

export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

// Tipos de cada pestaña del filtro de notificaciones
export const NOTIFICATION_KINDS: Record<string, NotificationType[]> = {
    friends: ['FRIEND_REQUEST', 'FRIEND_ACCEPTED'],
    events: ['EVENT_INVITATION', 'EVENT_UPDATED', 'EVENT_DELETED', 'EVENT_REMOVED', 'EVENT_JOINED'],
    groups: ['GROUP_ADDED', 'GROUP_REMOVED', 'GROUP_DELETED', 'GROUP_EVENT_CREATED'],
};