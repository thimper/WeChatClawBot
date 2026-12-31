export type OpenClawConfig = Record<string, any>;

export type ReplyPayload = {
  text?: string;
  mediaUrl?: string;
  mediaUrls?: string[];
};

export type ChannelAccountSnapshot = Record<string, any>;

type LogRuntime = { log?(message: string): void; error?(message: string): void };
type Outbound = {
  cfg: OpenClawConfig;
  accountId?: string | null;
  to: string;
  text: string;
  mediaUrl?: string;
};
type LoginParams = { accountId?: string; force?: boolean; timeoutMs?: number; verbose?: boolean };
type ErrorHandler = (error: unknown) => void;

// The test host only models the callbacks exercised by this channel.
export type PluginRuntime = {
  channel: {
    media: {
      saveMediaBuffer(buffer: Buffer, contentType?: string, subdir?: string, maxBytes?: number,
                      originalFilename?: string): Promise<{ path: string }>;
    };
    commands: unknown;
    routing: {
      resolveAgentRoute(params: unknown): { agentId: string; sessionKey: string; mainSessionKey: string };
    };
    session: {
      resolveStorePath(store: unknown, options: { agentId: string }): string;
      recordInboundSession(params: {
        storePath: string; sessionKey: string; ctx: unknown; updateLastRoute: unknown; onRecordError: ErrorHandler;
      }): Promise<void>;
    };
    reply: {
      finalizeInboundContext(ctx: { From: string; To: string }): {
        From: string; To: string; Body?: string; MediaPath?: string; MediaUrl?: string;
      };
      resolveHumanDelayConfig(cfg: OpenClawConfig, agentId: string): unknown;
      createReplyDispatcherWithTyping(options: {
        humanDelay: unknown;
        typingCallbacks: ReturnType<typeof createTypingCallbacks>;
        deliver(payload: ReplyPayload): Promise<void>;
        onError(error: unknown, info: { kind: string }): void;
      }): { dispatcher: unknown; replyOptions: unknown; markDispatchIdle(): void };
      withReplyDispatcher(options: { dispatcher: unknown; run(): Promise<unknown> }): Promise<unknown>;
      dispatchReplyFromConfig(options: unknown): Promise<unknown>;
    };
  };
};

export type ChannelPlugin<T> = {
  id: string;
  meta: Record<string, unknown>;
  configSchema: Record<string, unknown>;
  capabilities: Record<string, unknown>;
  messaging: { targetResolver: { looksLikeId(raw: string): boolean } };
  agentPrompt: { messageToolHints(): string[] };
  reload: { configPrefixes: string[] };
  config: {
    listAccountIds(cfg: OpenClawConfig): string[];
    resolveAccount(cfg: OpenClawConfig, accountId?: string | null): T;
    isConfigured(account: T): boolean;
    describeAccount(account: T): ChannelAccountSnapshot;
  };
  outbound: {
    deliveryMode: string;
    textChunkLimit: number;
    sendText(ctx: Outbound): Promise<unknown>;
    sendMedia(ctx: Outbound): Promise<unknown>;
  };
  status: {
    defaultRuntime: ChannelAccountSnapshot;
    collectStatusIssues(): unknown[];
    buildChannelSummary(ctx: { snapshot: ChannelAccountSnapshot }): ChannelAccountSnapshot;
    buildAccountSnapshot(ctx: { account: T; runtime: ChannelAccountSnapshot }): ChannelAccountSnapshot;
  };
  auth: { login(ctx: LoginParams & { cfg: OpenClawConfig; runtime?: LogRuntime }): Promise<void> };
  gateway: {
    startAccount(ctx: {
      account: T; cfg: OpenClawConfig; log?: { info?(message: string): void; error?: ErrorHandler };
      runtime?: LogRuntime; abortSignal?: AbortSignal; setStatus?(next: ChannelAccountSnapshot): void;
    }): Promise<void>;
    loginWithQrStart(params: LoginParams): Promise<{ qrDataUrl?: string; message: string }>;
    loginWithQrWait(params: LoginParams): Promise<{ connected: boolean; message: string }>;
  };
};

export { buildChannelConfigSchema, normalizeAccountId } from "./core.js";

export declare function createTypingCallbacks(options: {
  start(): Promise<unknown>;
  stop(): Promise<unknown>;
  onStartError: ErrorHandler;
  onStopError: ErrorHandler;
  keepaliveIntervalMs: number;
}): {
  start: () => Promise<void>;
  stop: () => Promise<void>;
  keepalive: () => Promise<void>;
};

export declare function resolveDirectDmAuthorizationOutcome(...args: unknown[]): string;

export declare function resolveSenderCommandAuthorizationWithRuntime(...args: unknown[]): Promise<{
  senderAllowedForCommands: boolean;
  commandAuthorized: boolean;
}>;

export declare function stripMarkdown(text: string): string;
