import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Send, MessageSquare, Users, UserCheck, Sparkles } from 'lucide-react';
import { AiChatMessage, CommunicationMessage, aiApi, communicationsApi } from '@/lib/api';
import { getLmsSocket } from '@/lib/socket';
import { SlideOverDrawer } from '@/components/ui/SlideOverDrawer';
import { Button } from '@/components/ui/Button';

export interface CommunicationsDrawerProps {
  open: boolean;
  onClose: () => void;
}

type ChannelType = 'qa' | 'cohort' | 'direct' | 'ai';

export const CommunicationsDrawer: React.FC<CommunicationsDrawerProps> = ({ open, onClose }) => {
  const queryClient = useQueryClient();
  const [channelType, setChannelType] = useState<ChannelType>('qa');
  const [channelId] = useState('general');
  const [draft, setDraft] = useState('');
  const [aiMessages, setAiMessages] = useState<AiChatMessage[]>([]);

  const { data: messages = [] } = useQuery({
    queryKey: ['student', 'comms', channelType, channelId],
    queryFn: () => communicationsApi.getMessages(channelType as 'qa' | 'cohort' | 'direct', channelId),
    enabled: open && channelType !== 'ai',
  });

  useEffect(() => {
    if (!open || channelType === 'ai') return;
    const socket = getLmsSocket();
    socket.emit('join_channel', { channelType, channelId });

    const onNewMessage = (msg: CommunicationMessage) => {
      if (msg.channelType === channelType && msg.channelId === channelId) {
        queryClient.setQueryData<CommunicationMessage[]>(
          ['student', 'comms', channelType, channelId],
          (prev = []) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]),
        );
      }
    };

    socket.on('message:new', onNewMessage);
    return () => {
      socket.off('message:new', onNewMessage);
      socket.emit('leave_channel', { channelType, channelId });
    };
  }, [open, channelType, channelId, queryClient]);

  const sendMutation = useMutation({
    mutationFn: (body: string) =>
      communicationsApi.sendMessage(channelType as 'qa' | 'cohort' | 'direct', channelId, body),
    onSuccess: (msg) => {
      setDraft('');
      queryClient.setQueryData<CommunicationMessage[]>(
        ['student', 'comms', channelType, channelId],
        (prev = []) => (prev.some((m) => m.id === msg.id) ? prev : [...prev, msg]),
      );
    },
  });

  const aiMutation = useMutation({
    mutationFn: (nextMessages: AiChatMessage[]) => aiApi.chat(nextMessages),
    onSuccess: (res) => {
      setAiMessages((prev) => [...prev, { role: 'assistant', content: res.reply }]);
    },
  });

  const tabs: Array<{ id: ChannelType; label: string; icon: React.ReactNode }> = [
    { id: 'qa', label: 'Q&A', icon: <MessageSquare className="w-3.5 h-3.5" /> },
    { id: 'cohort', label: 'Cohort', icon: <Users className="w-3.5 h-3.5" /> },
    { id: 'direct', label: 'Instructor', icon: <UserCheck className="w-3.5 h-3.5" /> },
    { id: 'ai', label: 'AI Tutor', icon: <Sparkles className="w-3.5 h-3.5" /> },
  ];

  return (
    <SlideOverDrawer
      open={open}
      onClose={onClose}
      title="Communications Hub"
      subtitle="Real-time Q&A, cohort community & instructor messaging"
    >
      <div className="flex flex-col h-full gap-4">
        <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-subtle border border-line shrink-0">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setChannelType(t.id)}
              className={`flex items-center justify-center gap-1.5 py-1.5 rounded-md text-label-sm transition-colors ${
                channelType === t.id
                  ? 'bg-surface text-fg shadow-sm'
                  : 'text-fg-secondary hover:text-fg'
              }`}
            >
              {t.icon}
              {t.label}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-3 pr-1">
          {channelType === 'ai' ? (
            aiMessages.length === 0 ? (
              <p className="text-body-md text-fg-tertiary text-center py-12">
                Ask the MERP AI Tutor anything about your courses, concepts, or assignments.
              </p>
            ) : (
              aiMessages.map((m, idx) => (
                <div
                  key={idx}
                  className={`p-3 rounded-lg border space-y-1 ${
                    m.role === 'user'
                      ? 'bg-brand-subtle border-fg-brand/20 ml-6'
                      : 'bg-subtle border-line mr-6'
                  }`}
                >
                  <span className="text-label-sm text-fg">
                    {m.role === 'user' ? 'You' : 'MERP AI Tutor'}
                  </span>
                  <p className="text-body-md text-fg-secondary whitespace-pre-wrap">{m.content}</p>
                </div>
              ))
            )
          ) : messages.length === 0 ? (
            <p className="text-body-md text-fg-tertiary text-center py-12">
              No messages in this channel yet. Start the conversation!
            </p>
          ) : (
            messages.map((m) => (
              <div key={m.id} className="p-3 rounded-lg bg-subtle border border-line space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-label-sm text-fg">{m.senderName}</span>
                  <span className="text-[11px] text-fg-tertiary">{m.senderRole}</span>
                </div>
                <p className="text-body-md text-fg-secondary">{m.body}</p>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            const text = draft.trim();
            if (!text) return;
            if (channelType === 'ai') {
              const next: AiChatMessage[] = [...aiMessages, { role: 'user', content: text }];
              setAiMessages(next);
              setDraft('');
              aiMutation.mutate(next);
            } else {
              sendMutation.mutate(text);
            }
          }}
          className="flex items-center gap-2 pt-3 border-t border-line shrink-0"
        >
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={channelType === 'ai' ? 'Ask AI Tutor a question...' : `Message ${channelType}...`}
            className="flex-1 h-9 px-3 rounded-md bg-canvas border border-line text-body-md text-fg focus:outline-none focus:border-line-focus"
          />
          <Button
            type="submit"
            size="sm"
            loading={sendMutation.isPending || aiMutation.isPending}
            icon={<Send className="w-3.5 h-3.5" />}
          >
            Send
          </Button>
        </form>
      </div>
    </SlideOverDrawer>
  );
};
