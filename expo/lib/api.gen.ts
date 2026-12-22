// lovable-skill: expo-backend-api@14. Generated from src/routes/api/public/ by `bun run gen:api`; do not edit.
import { api, setTokenProvider } from "./lovable-api";
import { getAccessToken } from "./api-auth";

export { ApiError } from "./lovable-api";

setTokenProvider(getAccessToken);

// An enum value in a response that this build was not generated with reaches screens as this literal.
export const UNKNOWN_ENUM_VALUE = "__unknown__";

interface EnumShape {
  enum?: unknown[];
  props?: Record<string, EnumShape>;
  items?: EnumShape;
  anyOf?: Record<string, EnumShape>;
}

function _knownEnums(value: unknown, shape: EnumShape): unknown {
  if (shape.enum) return shape.enum.includes(value) ? value : UNKNOWN_ENUM_VALUE;
  if (shape.anyOf) {
    const branch = shape.anyOf[value === null ? "null" : Array.isArray(value) ? "array" : typeof value];
    return branch ? _knownEnums(value, branch) : value;
  }
  if (Array.isArray(value)) {
    const items = shape.items;
    return items ? value.map((item) => _knownEnums(item, items)) : value;
  }
  if (value !== null && typeof value === "object" && shape.props) {
    const record = value as Record<string, unknown>;
    for (const [key, prop] of Object.entries(shape.props)) {
      if (Object.prototype.hasOwnProperty.call(record, key)) record[key] = _knownEnums(record[key], prop);
    }
  }
  return value;
}

export interface DeleteAccountOutput {
  deleted: boolean;
}
export function deleteAccount(): Promise<DeleteAccountOutput> {
  return api.delete<DeleteAccountOutput>(`/api/public/account`);
}

export interface FinishCallInput {
  id: string;
  durationSeconds: number;
}
export interface FinishCallOutput {
  id: string;
  durationSeconds: number;
}
export function finishCall(input: FinishCallInput): Promise<FinishCallOutput> {
  const { id, ...rest } = input;
  return api.patch<FinishCallOutput>(`/api/public/call-logs/${encodeURIComponent(String(id))}`, rest);
}

export interface GetCallStatusOutput {
  plan: "free" | "seasonPass" | "__unknown__";
  unlimited: boolean;
  callsUsed: number;
  callsLimit: number;
  minutesUsed: number;
  minutesLimit: number;
  canCall: boolean;
  blockedBy: ("calls" | "minutes" | "__unknown__") | null;
  familyNotes: number;
  manageUrl: string;
}
export function getCallStatus(): Promise<GetCallStatusOutput> {
  return api.get<GetCallStatusOutput>(`/api/public/call-status`).then((data) => _knownEnums(data, {"props":{"plan":{"enum":["free","seasonPass"]},"blockedBy":{"anyOf":{"string":{"enum":["calls","minutes"]}}}}}) as GetCallStatusOutput);
}

export interface GetPreferencesOutput {
  appearance: "automatic" | "light" | "dark" | "__unknown__";
}
export function getPreferences(): Promise<GetPreferencesOutput> {
  return api.get<GetPreferencesOutput>(`/api/public/preferences`).then((data) => _knownEnums(data, {"props":{"appearance":{"enum":["automatic","light","dark"]}}}) as GetPreferencesOutput);
}

export interface GetSantaMessageStatusOutput {
  plan: "free" | "seasonPass" | "__unknown__";
  unlimited: boolean;
  messagesUsed: number;
  messagesLimit: number;
  canSend: boolean;
  manageUrl: string;
}
export function getSantaMessageStatus(): Promise<GetSantaMessageStatusOutput> {
  return api.get<GetSantaMessageStatusOutput>(`/api/public/santa-messages`).then((data) => _knownEnums(data, {"props":{"plan":{"enum":["free","seasonPass"]}}}) as GetSantaMessageStatusOutput);
}

export interface LogCallStartedOutput {
  id: string;
}
export function logCallStarted(): Promise<LogCallStartedOutput> {
  return api.post<LogCallStartedOutput>(`/api/public/call-logs`);
}

export interface SendSantaMessageInput {
  /**
   * @minItems 1
   * @maxItems 16
   */
  lines: {
    from: "me" | "santa";
    text: string;
  }[];
}
export interface SendSantaMessageOutput {
  reply: string;
  messagesUsed: number;
  messagesLimit: number;
  canSend: boolean;
}
export function sendSantaMessage(input: SendSantaMessageInput): Promise<SendSantaMessageOutput> {
  return api.post<SendSantaMessageOutput>(`/api/public/santa-messages`, input);
}

export interface StartCallOutput {
  token: string;
  prompt: string;
  firstMessage: string;
  maxSeconds: number;
}
export function startCall(): Promise<StartCallOutput> {
  return api.post<StartCallOutput>(`/api/public/calls`);
}

export interface UpdatePreferencesInput {
  appearance: "automatic" | "light" | "dark";
}
export interface UpdatePreferencesOutput {
  appearance: "automatic" | "light" | "dark" | "__unknown__";
}
export function updatePreferences(input: UpdatePreferencesInput): Promise<UpdatePreferencesOutput> {
  return api.patch<UpdatePreferencesOutput>(`/api/public/preferences`, input).then((data) => _knownEnums(data, {"props":{"appearance":{"enum":["automatic","light","dark"]}}}) as UpdatePreferencesOutput);
}
