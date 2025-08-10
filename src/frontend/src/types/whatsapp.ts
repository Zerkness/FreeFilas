export interface WhatsAppMessage {
  id: string
  businessId: string
  customerId?: string
  queueId?: string
  messageId: string // WhatsApp message ID
  conversationId: string
  direction: MessageDirection
  type: WhatsAppMessageType
  status: MessageStatus
  content: MessageContent
  metadata: MessageMetadata
  timestamp: string
  deliveredAt?: string
  readAt?: string
  errorMessage?: string
  retryCount: number
  createdAt: string
  updatedAt: string
}

export interface MessageContent {
  text?: TextContent
  image?: MediaContent
  audio?: MediaContent
  video?: MediaContent
  document?: DocumentContent
  location?: LocationContent
  contact?: ContactContent
  interactive?: InteractiveContent
  template?: TemplateContent
}

export interface TextContent {
  body: string
  preview_url?: boolean
}

export interface MediaContent {
  id?: string
  link?: string
  caption?: string
  filename?: string
  sha256?: string
  mime_type?: string
  file_size?: number
}

export interface DocumentContent extends MediaContent {
  filename: string
}

export interface LocationContent {
  latitude: number
  longitude: number
  name?: string
  address?: string
}

export interface ContactContent {
  addresses?: ContactAddress[]
  birthday?: string
  emails?: ContactEmail[]
  name: ContactName
  org?: ContactOrg
  phones?: ContactPhone[]
  urls?: ContactUrl[]
}

export interface ContactAddress {
  street?: string
  city?: string
  state?: string
  zip?: string
  country?: string
  country_code?: string
  type?: 'HOME' | 'WORK'
}

export interface ContactEmail {
  email?: string
  type?: 'HOME' | 'WORK'
}

export interface ContactName {
  formatted_name: string
  first_name?: string
  last_name?: string
  middle_name?: string
  suffix?: string
  prefix?: string
}

export interface ContactOrg {
  company?: string
  department?: string
  title?: string
}

export interface ContactPhone {
  phone?: string
  wa_id?: string
  type?: 'HOME' | 'WORK'
}

export interface ContactUrl {
  url?: string
  type?: 'HOME' | 'WORK'
}

export interface InteractiveContent {
  type: InteractiveType
  header?: InteractiveHeader
  body?: InteractiveBody
  footer?: InteractiveFooter
  action: InteractiveAction
}

export interface InteractiveHeader {
  type: 'text' | 'image' | 'video' | 'document'
  text?: string
  image?: MediaContent
  video?: MediaContent
  document?: DocumentContent
}

export interface InteractiveBody {
  text: string
}

export interface InteractiveFooter {
  text: string
}

export interface InteractiveAction {
  buttons?: InteractiveButton[]
  sections?: InteractiveSection[]
  button?: string // for list messages
}

export interface InteractiveButton {
  type: 'reply'
  reply: {
    id: string
    title: string
  }
}

export interface InteractiveSection {
  title?: string
  rows: InteractiveRow[]
}

export interface InteractiveRow {
  id: string
  title: string
  description?: string
}

export interface TemplateContent {
  name: string
  language: TemplateLanguage
  components?: TemplateComponent[]
}

export interface TemplateLanguage {
  code: string
  policy?: 'deterministic'
}

export interface TemplateComponent {
  type: 'header' | 'body' | 'footer' | 'button'
  sub_type?: 'quick_reply' | 'url'
  index?: string
  parameters?: TemplateParameter[]
}

export interface TemplateParameter {
  type: 'text' | 'currency' | 'date_time' | 'image' | 'document' | 'video'
  text?: string
  currency?: {
    fallback_value: string
    code: string
    amount_1000: number
  }
  date_time?: {
    fallback_value: string
  }
  image?: MediaContent
  document?: DocumentContent
  video?: MediaContent
}

export interface MessageMetadata {
  from: string // Phone number
  to: string // Phone number
  context?: MessageContext
  referral?: MessageReferral
  forwarded?: boolean
  frequently_forwarded?: boolean
  webhook_id?: string
  pricing?: MessagePricing
  conversation?: ConversationInfo
}

export interface MessageContext {
  from: string
  id: string
  referred_product?: {
    catalog_id: string
    product_retailer_id: string
  }
}

export interface MessageReferral {
  source_url: string
  source_type: 'ad' | 'post'
  source_id?: string
  headline?: string
  body?: string
  media_type?: 'image' | 'video'
  image_url?: string
  video_url?: string
  thumbnail_url?: string
}

export interface MessagePricing {
  billable: boolean
  pricing_model: 'CBP' | 'NBP'
  category: 'authentication' | 'marketing' | 'utility' | 'service'
}

export interface ConversationInfo {
  id: string
  expiration_timestamp?: string
  origin: {
    type: 'authentication' | 'marketing' | 'utility' | 'service' | 'referral_conversion'
  }
}

// Enums
export enum MessageDirection {
  INBOUND = 'inbound',
  OUTBOUND = 'outbound'
}

export enum WhatsAppMessageType {
  TEXT = 'text',
  IMAGE = 'image',
  AUDIO = 'audio',
  VIDEO = 'video',
  DOCUMENT = 'document',
  LOCATION = 'location',
  CONTACT = 'contact',
  INTERACTIVE = 'interactive',
  TEMPLATE = 'template',
  STICKER = 'sticker',
  REACTION = 'reaction',
  UNSUPPORTED = 'unsupported'
}

export enum MessageStatus {
  PENDING = 'pending',
  SENT = 'sent',
  DELIVERED = 'delivered',
  READ = 'read',
  FAILED = 'failed',
  DELETED = 'deleted'
}

export enum InteractiveType {
  BUTTON = 'button',
  LIST = 'list',
  PRODUCT = 'product',
  PRODUCT_LIST = 'product_list'
}

// WhatsApp Business API Configuration
export interface WhatsAppConfig {
  phoneNumberId: string
  accessToken: string
  webhookVerifyToken: string
  webhookUrl: string
  businessAccountId: string
  appId: string
  appSecret: string
  isConnected: boolean
  lastSyncAt?: string
  settings: WhatsAppSettings
}

export interface WhatsAppSettings {
  autoReply: boolean
  businessHours: boolean
  awayMessage: string
  welcomeMessage: string
  queueFullMessage: string
  queueClosedMessage: string
  positionUpdateTemplate: string
  reminderTemplate: string
  completionTemplate: string
  cancellationTemplate: string
  language: string
  timezone: string
}

// Templates
export interface WhatsAppTemplate {
  id: string
  name: string
  category: TemplateCategory
  language: string
  status: TemplateStatus
  components: TemplateComponent[]
  createdAt: string
  updatedAt: string
}

export enum TemplateCategory {
  AUTHENTICATION = 'authentication',
  MARKETING = 'marketing',
  UTILITY = 'utility'
}

export enum TemplateStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
  DISABLED = 'disabled'
}

// Webhook events
export interface WhatsAppWebhookEvent {
  object: 'whatsapp_business_account'
  entry: WhatsAppWebhookEntry[]
}

export interface WhatsAppWebhookEntry {
  id: string
  changes: WhatsAppWebhookChange[]
}

export interface WhatsAppWebhookChange {
  value: WhatsAppWebhookValue
  field: 'messages' | 'message_template_status_update'
}

export interface WhatsAppWebhookValue {
  messaging_product: 'whatsapp'
  metadata: {
    display_phone_number: string
    phone_number_id: string
  }
  contacts?: WhatsAppContact[]
  messages?: WhatsAppIncomingMessage[]
  statuses?: WhatsAppMessageStatus[]
  errors?: WhatsAppError[]
}

export interface WhatsAppContact {
  profile: {
    name: string
  }
  wa_id: string
}

export interface WhatsAppIncomingMessage {
  from: string
  id: string
  timestamp: string
  type: WhatsAppMessageType
  context?: MessageContext
  text?: TextContent
  image?: MediaContent
  audio?: MediaContent
  video?: MediaContent
  document?: DocumentContent
  location?: LocationContent
  contact?: ContactContent
  interactive?: {
    type: InteractiveType
    button_reply?: {
      id: string
      title: string
    }
    list_reply?: {
      id: string
      title: string
      description?: string
    }
  }
}

export interface WhatsAppMessageStatus {
  id: string
  status: MessageStatus
  timestamp: string
  recipient_id: string
  conversation?: ConversationInfo
  pricing?: MessagePricing
  errors?: WhatsAppError[]
}

export interface WhatsAppError {
  code: number
  title: string
  message: string
  error_data?: {
    details: string
  }
}

// API Request/Response types
export interface SendMessageRequest {
  messaging_product: 'whatsapp'
  recipient_type: 'individual'
  to: string
  type: WhatsAppMessageType
  text?: TextContent
  image?: MediaContent
  audio?: MediaContent
  video?: MediaContent
  document?: DocumentContent
  location?: LocationContent
  contact?: ContactContent
  interactive?: InteractiveContent
  template?: TemplateContent
}

export interface SendMessageResponse {
  messaging_product: 'whatsapp'
  contacts: {
    input: string
    wa_id: string
  }[]
  messages: {
    id: string
  }[]
}

export interface MediaUploadResponse {
  id: string
}

export interface MediaInfoResponse {
  id: string
  url: string
  mime_type: string
  sha256: string
  file_size: number
}

// Form data types
export interface WhatsAppConfigFormData {
  phoneNumberId: string
  accessToken: string
  webhookVerifyToken: string
  businessAccountId: string
  appId: string
  appSecret: string
}

export interface WhatsAppSettingsFormData {
  autoReply: boolean
  businessHours: boolean
  awayMessage: string
  welcomeMessage: string
  queueFullMessage: string
  queueClosedMessage: string
  positionUpdateTemplate: string
  reminderTemplate: string
  completionTemplate: string
  cancellationTemplate: string
  language: string
  timezone: string
}

export interface SendMessageFormData {
  to: string
  type: WhatsAppMessageType
  message: string
  mediaUrl?: string
  templateName?: string
  templateLanguage?: string
  templateParameters?: string[]
}

// Analytics types
export interface WhatsAppAnalytics {
  period: 'today' | 'yesterday' | 'last_7_days' | 'last_30_days' | 'this_month' | 'last_month' | 'custom'
  messagesSent: number
  messagesReceived: number
  messagesDelivered: number
  messagesRead: number
  messagesFailed: number
  conversationsStarted: number
  conversationsCompleted: number
  averageResponseTime: number // in minutes
  customerSatisfaction?: number
  costs: WhatsAppCosts
  trends: WhatsAppTrends
}

export interface WhatsAppCosts {
  total: number
  byCategory: Record<string, number>
  currency: string
}

export interface WhatsAppTrends {
  messageVolume: DataPoint[]
  deliveryRates: DataPoint[]
  responseTimes: DataPoint[]
  conversationFlow: DataPoint[]
}

export interface DataPoint {
  timestamp: string
  value: number
  label?: string
}

export enum AnalyticsPeriod {
  TODAY = 'today',
  YESTERDAY = 'yesterday',
  LAST_7_DAYS = 'last_7_days',
  LAST_30_DAYS = 'last_30_days',
  THIS_MONTH = 'this_month',
  LAST_MONTH = 'last_month',
  CUSTOM = 'custom'
}