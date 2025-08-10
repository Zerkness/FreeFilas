import React from 'react';
import { Modal, Form, Input, Button, Space } from 'antd';
import { UserOutlined, PhoneOutlined, FileTextOutlined } from '@ant-design/icons';
import { useCustomerForm } from '@/hooks/useCustomerForm';
import { useCustomerActions } from '@/hooks/useCustomerActions';

interface AddCustomerModalProps {
  visible: boolean;
  queueId: string;
  queueName?: string;
  onCancel: () => void;
  onSuccess?: () => void;
}

const AddCustomerModal: React.FC<AddCustomerModalProps> = ({
  visible,
  queueId,
  queueName,
  onCancel,
  onSuccess
}) => {
  const { addCustomer } = useCustomerActions({
    onSuccess: () => {
      onSuccess?.();
      onCancel();
    }
  });

  const {
    form,
    loading,
    errors,
    handleSubmit,
    handleCancel,
    handlePhoneChange,
    getValidationRules,
    isFormValid
  } = useCustomerForm({
    onSubmit: async (data) => {
      await addCustomer(queueId, data);
    },
    onCancel
  });

  const validationRules = getValidationRules();

  const handleModalCancel = () => {
    handleCancel();
    onCancel();
  };

  const handleFormSubmit = async () => {
    try {
      const values = await form.validateFields();
      await handleSubmit(values);
    } catch (error) {
      console.error('Validation failed:', error);
    }
  };

  return (
    <Modal
      title={
        <Space>
          <UserOutlined />
          <span>Agregar Cliente{queueName ? ` a ${queueName}` : ''}</span>
        </Space>
      }
      open={visible}
      onCancel={handleModalCancel}
      footer={[
        <Button key="cancel" onClick={handleModalCancel}>
          Cancelar
        </Button>,
        <Button
          key="submit"
          type="primary"
          loading={loading}
          onClick={handleFormSubmit}
        >
          Agregar Cliente
        </Button>
      ]}
      width={500}
      destroyOnHidden
    >
      <Form
        form={form}
        layout="vertical"
        onFinish={handleSubmit}
        autoComplete="off"
      >
        {errors.general && (
          <div style={{ 
            color: '#ff4d4f', 
            marginBottom: 16, 
            padding: '8px 12px', 
            backgroundColor: '#fff2f0', 
            border: '1px solid #ffccc7', 
            borderRadius: 6 
          }}>
            {errors.general}
          </div>
        )}

        <Form.Item
          name="name"
          label="Nombre completo"
          rules={validationRules.name}
          validateStatus={errors.name ? 'error' : ''}
          help={errors.name}
        >
          <Input
            prefix={<UserOutlined />}
            placeholder="Ingrese el nombre completo del cliente"
            size="large"
            maxLength={100}
            showCount
          />
        </Form.Item>

        <Form.Item
          name="phoneNumber"
          label="Número de teléfono"
          rules={validationRules.phoneNumber}
          validateStatus={errors.phoneNumber ? 'error' : ''}
          help={errors.phoneNumber}
        >
          <Input
            prefix={<PhoneOutlined />}
            placeholder="Ingrese el número de teléfono"
            size="large"
            onChange={(e) => handlePhoneChange(e.target.value)}
            maxLength={20}
          />
        </Form.Item>

        <Form.Item
          name="notes"
          label="Notas adicionales (opcional)"
          rules={validationRules.notes}
          validateStatus={errors.notes ? 'error' : ''}
          help={errors.notes}
        >
          <Input.TextArea
            prefix={<FileTextOutlined />}
            placeholder="Información adicional sobre el cliente o su solicitud"
            rows={3}
            maxLength={500}
            showCount
          />
        </Form.Item>

        <div style={{ 
          backgroundColor: '#f6ffed', 
          border: '1px solid #b7eb8f', 
          borderRadius: 6, 
          padding: 12, 
          marginTop: 16 
        }}>
          <p style={{ margin: 0, fontSize: '14px', color: '#389e0d' }}>
            <strong>Información:</strong> El cliente será agregado al final de la fila y recibirá una notificación con su posición actual.
          </p>
        </div>
      </Form>
    </Modal>
  );
};

export default AddCustomerModal;