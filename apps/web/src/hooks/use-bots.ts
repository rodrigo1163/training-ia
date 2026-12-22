import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { createBot } from "@/api/bots/create-bot";
import { deleteBot } from "@/api/bots/delete-bot";
import { editBot } from "@/api/bots/edit-bot";
import { editKnowledgeDescriptionSetting } from "@/api/bots/edit-knowledge-description-setting";
import { editBotBehavior } from "@/api/bots/edit-bot-behavior";
import { editBotMaxMessagesPerDay } from "@/api/bots/edit-bot-max-messages-per-day";
import { editBotMaxUserMessagesPerConversation } from "@/api/bots/edit-bot-max-user-messages-per-conversation";
import { editChatConfig } from "@/api/bots/edit-chat-config";
import { fetchBot } from "@/api/bots/fetch-bot";
import { fetchBots } from "@/api/bots/fetch-bots";
import { removeAvatar } from "@/api/bots/remove-avatar";
import { uploadAvatar } from "@/api/bots/upload-avatar";
import type {
  Bot,
  BotBehaviorUpdate,
  ChatConfigPatch,
  EditBotInput,
} from "@/api/bots/types";

export const botsQueryKey = (orgSlug: string) => ["bots", orgSlug] as const;
export const botQueryKey = (orgSlug: string, botSlug: string) =>
  ["bot", orgSlug, botSlug] as const;

export function botsQueryOptions(orgSlug: string) {
  return queryOptions({
    queryKey: botsQueryKey(orgSlug),
    queryFn: () => fetchBots(orgSlug),
  });
}

export function botQueryOptions(orgSlug: string, botSlug: string) {
  return queryOptions({
    queryKey: botQueryKey(orgSlug, botSlug),
    queryFn: () => fetchBot(orgSlug, botSlug),
  });
}

export function useBotsQuery(orgSlug: string) {
  return useQuery(botsQueryOptions(orgSlug));
}

export function useBotQuery(orgSlug: string, botSlug: string) {
  return useQuery(botQueryOptions(orgSlug, botSlug));
}

export function useCreateBotMutation(orgSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (name: string) => createBot(orgSlug, name),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: botsQueryKey(orgSlug) }),
  });
}

export function useEditBotMutation(orgSlug: string, botSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: EditBotInput) => editBot(orgSlug, botSlug, input),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
      await queryClient.invalidateQueries({ queryKey: botsQueryKey(orgSlug) });
    },
  });
}

export function useEditChatConfigMutation(orgSlug: string, botSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (patch: ChatConfigPatch) =>
      editChatConfig(orgSlug, botSlug, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
    },
  });
}

export function useEditKnowledgeDescriptionSettingMutation(
  orgSlug: string,
  botSlug: string,
) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (value: boolean) =>
      editKnowledgeDescriptionSetting(orgSlug, botSlug, value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
      await queryClient.invalidateQueries({ queryKey: botsQueryKey(orgSlug) });
    },
  });
}

export function useEditBotBehaviorMutation(orgSlug: string, botSlug: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (patch: BotBehaviorUpdate) =>
      editBotBehavior(orgSlug, botSlug, patch),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
      await queryClient.invalidateQueries({ queryKey: botsQueryKey(orgSlug) });
    },
  });
}

export function useEditBotMaxMessagesPerDayMutation(
  orgSlug: string,
  botSlug: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (value: number | null) =>
      editBotMaxMessagesPerDay(orgSlug, botSlug, value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
    },
  });
}

export function useEditBotMaxUserMessagesPerConversationMutation(
  orgSlug: string,
  botSlug: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (value: number | null) =>
      editBotMaxUserMessagesPerConversation(orgSlug, botSlug, value),
    onSuccess: async () => {
      await queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
    },
  });
}

export function useUploadBotAvatarMutation(orgSlug: string, botSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file: File) => uploadAvatar(orgSlug, botSlug, file),
    onSuccess: (avatarUrl) => {
      queryClient.setQueryData<Bot | undefined>(
        botQueryKey(orgSlug, botSlug),
        (bot) =>
          bot
            ? {
                ...bot,
                avatarUrl,
                chatConfig: { ...bot.chatConfig, avatarUrl },
              }
            : bot,
      );
    },
  });
}

export function useRemoveBotAvatarMutation(orgSlug: string, botSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: () => removeAvatar(orgSlug, botSlug),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: botQueryKey(orgSlug, botSlug),
      });
    },
  });
}

export function useDeleteBotMutation(orgSlug: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (botSlug: string) => deleteBot(orgSlug, botSlug),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: botsQueryKey(orgSlug) }),
  });
}
