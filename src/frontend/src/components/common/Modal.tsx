import React from 'react'
import { Modal as AntModal, Button, Space, Typography } from 'antd'
import type { ButtonProps } from 'antd'
import {
  ExclamationCircleOutlined,
  CheckCircleOutlined,
  InfoCircleOutlined,
  CloseCircleOutlined,
  QuestionCircleOutlined
} from '@ant-design/icons'

const { confirm } = AntModal
const { Text } = Typography

interface BaseModalProps {
  open: boolean
  onCancel: () => void
  title?: string
  width?: number | string
  centered?: boolean
  maskClosable?: boolean
  keyboard?: boolean
  destroyOnHidden?: boolean
  className?: string
  zIndex?: number
}

interface ModalProps extends BaseModalProps {
  children: React.ReactNode
  footer?: React.ReactNode | null
  onOk?: () => void
  okText?: string
  cancelText?: string
  okButtonProps?: ButtonProps
  cancelButtonProps?: ButtonProps
  confirmLoading?: boolean
  closable?: boolean
}

interface FormModalProps extends BaseModalProps {
  children: React.ReactNode
  onSubmit: () => void
  onReset?: () => void
  submitText?: string
  resetText?: string
  cancelText?: string
  submitLoading?: boolean
  submitDisabled?: boolean
  showReset?: boolean
  submitButtonProps?: ButtonProps
  resetButtonProps?: ButtonProps
  cancelButtonProps?: ButtonProps
}

interface ConfirmModalOptions {
  title?: string
  content?: React.ReactNode
  onOk?: () => void | Promise<void>
  onCancel?: () => void
  okText?: string
  cancelText?: string
  type?: 'info' | 'success' | 'error' | 'warning' | 'confirm'
  icon?: React.ReactNode
  okType?: 'primary' | 'danger' | 'default'
  centered?: boolean
  width?: number
  maskClosable?: boolean
  autoFocusButton?: 'ok' | 'cancel' | null
}

interface ViewModalProps extends BaseModalProps {
  children: React.ReactNode
  closeText?: string
  actions?: React.ReactNode
}

/**
 * Modal básico reutilizable
 */
export const Modal: React.FC<ModalProps> = ({
  open,
  onCancel,
  onOk,
  title,
  children,
  footer,
  okText = 'Aceptar',
  cancelText = 'Cancelar',
  okButtonProps,
  cancelButtonProps,
  confirmLoading = false,
  closable = true,
  width = 520,
  centered = true,
  maskClosable = true,
  keyboard = true,
  destroyOnHidden = false,
  className,
  zIndex
}) => {
  const defaultFooter = footer === null ? null : footer || (
    <Space>
      <Button
        onClick={onCancel}
        {...cancelButtonProps}
      >
        {cancelText}
      </Button>
      {onOk && (
        <Button
          type="primary"
          loading={confirmLoading}
          onClick={onOk}
          {...okButtonProps}
        >
          {okText}
        </Button>
      )}
    </Space>
  )

  return (
    <AntModal
      open={open}
      onCancel={onCancel}
      title={title}
      footer={defaultFooter}
      width={width}
      centered={centered}
      maskClosable={maskClosable}
      keyboard={keyboard}
      destroyOnHidden={destroyOnHidden}
      closable={closable}
      className={className}
      zIndex={zIndex}
    >
      {children}
    </AntModal>
  )
}

/**
 * Modal para formularios
 */
export const FormModal: React.FC<FormModalProps> = ({
  open,
  onCancel,
  onSubmit,
  onReset,
  title,
  children,
  submitText = 'Guardar',
  resetText = 'Restablecer',
  cancelText = 'Cancelar',
  submitLoading = false,
  submitDisabled = false,
  showReset = false,
  submitButtonProps,
  resetButtonProps,
  cancelButtonProps,
  width = 600,
  centered = true,
  maskClosable = false,
  keyboard = true,
  destroyOnHidden = true,
  className,
  zIndex
}) => {
  const footer = (
    <Space>
      <Button
        onClick={onCancel}
        {...cancelButtonProps}
      >
        {cancelText}
      </Button>
      {showReset && onReset && (
        <Button
          onClick={onReset}
          {...resetButtonProps}
        >
          {resetText}
        </Button>
      )}
      <Button
        type="primary"
        loading={submitLoading}
        disabled={submitDisabled}
        onClick={onSubmit}
        {...submitButtonProps}
      >
        {submitText}
      </Button>
    </Space>
  )

  return (
    <AntModal
      open={open}
      onCancel={onCancel}
      title={title}
      footer={footer}
      width={width}
      centered={centered}
      maskClosable={maskClosable}
      keyboard={keyboard}
      destroyOnHidden={destroyOnHidden}
      className={className}
      zIndex={zIndex}
    >
      {children}
    </AntModal>
  )
}

/**
 * Modal para visualización (solo lectura)
 */
export const ViewModal: React.FC<ViewModalProps> = ({
  open,
  onCancel,
  title,
  children,
  closeText = 'Cerrar',
  actions,
  width = 600,
  centered = true,
  maskClosable = true,
  keyboard = true,
  destroyOnHidden = false,
  className,
  zIndex
}) => {
  const footer = (
    <Space>
      {actions}
      <Button onClick={onCancel}>
        {closeText}
      </Button>
    </Space>
  )

  return (
    <AntModal
      open={open}
      onCancel={onCancel}
      title={title}
      footer={footer}
      width={width}
      centered={centered}
      maskClosable={maskClosable}
      keyboard={keyboard}
      destroyOnHidden={destroyOnHidden}
      className={className}
      zIndex={zIndex}
    >
      {children}
    </AntModal>
  )
}

/**
 * Funciones para modales de confirmación
 */
export const showConfirm = (options: ConfirmModalOptions) => {
  const {
    title = '¿Estás seguro?',
    content,
    onOk,
    onCancel,
    okText = 'Sí',
    cancelText = 'No',
    type = 'confirm',
    icon,
    okType = 'primary',
    centered = true,
    width = 416,
    maskClosable = false,
    autoFocusButton = 'ok'
  } = options

  const getIcon = () => {
    if (icon) return icon
    
    switch (type) {
      case 'info':
        return <InfoCircleOutlined style={{ color: '#1890ff' }} />
      case 'success':
        return <CheckCircleOutlined style={{ color: '#52c41a' }} />
      case 'error':
        return <CloseCircleOutlined style={{ color: '#ff4d4f' }} />
      case 'warning':
        return <ExclamationCircleOutlined style={{ color: '#faad14' }} />
      case 'confirm':
      default:
        return <QuestionCircleOutlined style={{ color: '#faad14' }} />
    }
  }

  return confirm({
    title,
    content,
    icon: getIcon(),
    onOk,
    onCancel,
    okText,
    cancelText,
    okType,
    centered,
    width,
    maskClosable,
    autoFocusButton
  })
}

/**
 * Modal de confirmación de eliminación
 */
export const showDeleteConfirm = ({
  title = '¿Eliminar elemento?',
  content = 'Esta acción no se puede deshacer.',
  onOk,
  onCancel,
  okText = 'Eliminar',
  cancelText = 'Cancelar'
}: Partial<ConfirmModalOptions> = {}) => {
  return showConfirm({
    title,
    content,
    onOk,
    onCancel,
    okText,
    cancelText,
    type: 'error',
    okType: 'danger'
  })
}

/**
 * Modal de información
 */
export const showInfo = ({
  title = 'Información',
  content,
  onOk,
  okText = 'Entendido'
}: Partial<ConfirmModalOptions> = {}) => {
  return showConfirm({
    title,
    content,
    onOk,
    okText,
    type: 'info',
    cancelText: undefined
  })
}

/**
 * Modal de éxito
 */
export const showSuccess = ({
  title = 'Éxito',
  content,
  onOk,
  okText = 'Continuar'
}: Partial<ConfirmModalOptions> = {}) => {
  return showConfirm({
    title,
    content,
    onOk,
    okText,
    type: 'success',
    cancelText: undefined
  })
}

/**
 * Modal de error
 */
export const showError = ({
  title = 'Error',
  content,
  onOk,
  okText = 'Entendido'
}: Partial<ConfirmModalOptions> = {}) => {
  return showConfirm({
    title,
    content,
    onOk,
    okText,
    type: 'error',
    cancelText: undefined
  })
}

/**
 * Modal de advertencia
 */
export const showWarning = ({
  title = 'Advertencia',
  content,
  onOk,
  onCancel,
  okText = 'Continuar',
  cancelText = 'Cancelar'
}: Partial<ConfirmModalOptions> = {}) => {
  return showConfirm({
    title,
    content,
    onOk,
    onCancel,
    okText,
    cancelText,
    type: 'warning'
  })
}

/**
 * Hook para manejar estado de modales
 */
export const useModal = (initialState = false) => {
  const [open, setOpen] = React.useState(initialState)

  const show = React.useCallback(() => setOpen(true), [])
  const hide = React.useCallback(() => setOpen(false), [])
  const toggle = React.useCallback(() => setOpen(prev => !prev), [])

  return {
    open,
    show,
    hide,
    toggle,
    setOpen
  }
}

export default Modal