import { Link } from "react-router-dom";
import { useChat } from "../../app/ChatProvider";
import { Icon } from "../ui/Icon";

export function MessagesBell() {
  const { unread } = useChat();
  return (
    <Link
      to="/messages"
      className="header-icon relative"
      aria-label={`Mensajes: ${unread} sin leer`}
      title="Mensajes"
    >
      <Icon name="mail" />
      {unread > 0 && (
        <span className="count-badge">{unread > 99 ? "99+" : unread}</span>
      )}
    </Link>
  );
}
