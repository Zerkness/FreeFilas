import type { MessageTemplate } from '../types/qr.types';

export const MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'restaurant-basic',
    name: 'Restaurante - Básico',
    message: 'Hola! Quiero unirme a la fila de {businessName}. Token: {queueToken}',
    businessType: 'restaurant',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'restaurant-friendly',
    name: 'Restaurante - Amigable',
    message: '¡Hola! 👋 Me gustaría reservar mi lugar en la fila de {businessName}. Mi token es: {queueToken}',
    businessType: 'restaurant',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'retail-basic',
    name: 'Tienda - Básico',
    message: 'Hola, quiero hacer fila en {businessName}. Token: {queueToken}',
    businessType: 'retail',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'retail-professional',
    name: 'Tienda - Profesional',
    message: 'Buenos días. Solicito unirme a la fila de atención de {businessName}. Token de acceso: {queueToken}',
    businessType: 'retail',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'service-appointment',
    name: 'Servicios - Cita',
    message: 'Hola! Tengo una cita en {businessName} y quiero confirmar mi lugar en fila. Token: {queueToken}',
    businessType: 'service',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'service-walkin',
    name: 'Servicios - Sin cita',
    message: 'Hola! Me gustaría ser atendido en {businessName}. ¿Puedo unirme a la fila? Token: {queueToken}',
    businessType: 'service',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'medical-appointment',
    name: 'Médico - Cita',
    message: 'Buenos días. Tengo cita médica en {businessName}. Token de confirmación: {queueToken}',
    businessType: 'medical',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'medical-emergency',
    name: 'Médico - Urgencia',
    message: 'Hola, necesito atención médica en {businessName}. Token: {queueToken}',
    businessType: 'medical',
    variables: ['businessName', 'queueToken'],
  },
  {
    id: 'custom-basic',
    name: 'Personalizado - Básico',
    message: 'Hola! Token: {queueToken}',
    businessType: 'custom',
    variables: ['queueToken'],
  },
];

export const getTemplatesByBusinessType = (businessType: string): MessageTemplate[] => {
  return MESSAGE_TEMPLATES.filter(template => 
    template.businessType === businessType || template.businessType === 'custom'
  );
};

export const getTemplateById = (id: string): MessageTemplate | undefined => {
  return MESSAGE_TEMPLATES.find(template => template.id === id);
};

export const processMessageTemplate = (
  template: string,
  variables: Record<string, string>
): string => {
  let processedMessage = template;
  
  Object.entries(variables).forEach(([key, value]) => {
    const placeholder = `{${key}}`;
    processedMessage = processedMessage.replace(new RegExp(placeholder, 'g'), value);
  });
  
  return processedMessage;
};

export const DEFAULT_WHATSAPP_PHONE = '+56912345678'; // Placeholder - should come from env

export const generateWhatsAppUrl = (
  phoneNumber: string,
  message: string
): string => {
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${phoneNumber}?text=${encodedMessage}`;
};