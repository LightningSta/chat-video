import { FormEvent, useEffect, useRef, useState } from 'react';
import type { Message } from '../types';
import { useAuth } from '../auth/AuthContext';

type ChatPanelProps = {
  messages: Message[];
  onSend: (text: string) => Promise<void>;
  isSending?: boolean;
};

export function ChatPanel({ messages, onSend, isSending = false }: ChatPanelProps) {
  const [text, setText] = useState('');
  const listRef = useRef<HTMLDivElement | null>(null);
  const { user } = useAuth();

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: 'smooth'
    });
  }, [messages.length]);

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const normalized = text.trim();

    if (!normalized) return;

    await onSend(normalized);
    setText('');
  };

  return (
    <section className="chat-panel" aria-label="Чат комнаты">
      <div className="panel-title">
        <h2>Чат</h2>
        <span>{messages.length} сообщений</span>
      </div>

      <div className="message-list" ref={listRef}>
        {messages.length === 0 ? (
          <p className="empty-text">Сообщений пока нет. Напишите первым.</p>
        ) : (
          messages.map((message) => {
            const isOwn = message.author.id === user?.id;
            return (
              <div className={`message ${isOwn ? 'message-own' : ''}`} key={message.id}>
                <div className="message-header">
                  <strong>{message.author.displayName}</strong>
                  <span>{new Date(message.createdAt).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p>{message.text}</p>
              </div>
            );
          })
        )}
      </div>

      <form className="chat-form" onSubmit={handleSubmit}>
        <textarea
          value={text}
          rows={2}
          placeholder="Введите сообщение..."
          onChange={(event) => setText(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
              event.preventDefault();
              const normalized = text.trim();
              if (!normalized) return;
              void onSend(normalized).then(() => setText(''));
            }
          }}
        />
        <button className="button button-primary" type="submit" disabled={isSending || !text.trim()}>
          Отправить
        </button>
      </form>
    </section>
  );
}
