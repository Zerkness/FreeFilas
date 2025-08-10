import React from 'react'
import { Form, Input, Select, DatePicker, TimePicker, InputNumber, Switch, Checkbox, Radio } from 'antd'
import { Controller } from 'react-hook-form'
import type { Control, FieldError } from 'react-hook-form'
import { EyeInvisibleOutlined, EyeTwoTone } from '@ant-design/icons'

const { Option } = Select
const { TextArea } = Input
const { Group: RadioGroup } = Radio
const { Group: CheckboxGroup } = Checkbox

interface BaseFieldProps<T = Record<string, unknown>> {
  name: string
  label?: string
  control: Control<T>
  error?: FieldError
  required?: boolean
  disabled?: boolean
  placeholder?: string
  help?: string
  className?: string
}

interface InputFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  type?: 'text' | 'email' | 'password' | 'url' | 'tel'
  maxLength?: number
  showCount?: boolean
  prefix?: React.ReactNode
  suffix?: React.ReactNode
  addonBefore?: React.ReactNode
  addonAfter?: React.ReactNode
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void
}

interface TextAreaFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  rows?: number
  maxLength?: number
  showCount?: boolean
  autoSize?: boolean | { minRows?: number; maxRows?: number }
}

interface SelectFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  options: Array<{ label: string; value: string | number; disabled?: boolean }>
  mode?: 'multiple' | 'tags'
  allowClear?: boolean
  showSearch?: boolean
  filterOption?: boolean | ((input: string, option: { label: string; value: string | number }) => boolean)
  loading?: boolean
}

interface NumberFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  min?: number
  max?: number
  step?: number
  precision?: number
  formatter?: (value: number | string | undefined) => string
  parser?: (value: string | undefined) => number
  prefix?: React.ReactNode
  suffix?: React.ReactNode
}

interface SwitchFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  checkedChildren?: React.ReactNode
  unCheckedChildren?: React.ReactNode
  size?: 'small' | 'default'
}

interface CheckboxFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  options?: Array<{ label: string; value: string | number | boolean; disabled?: boolean }>
  children?: React.ReactNode
}

interface RadioFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  options: Array<{ label: string; value: string | number; disabled?: boolean }>
  optionType?: 'default' | 'button'
  buttonStyle?: 'outline' | 'solid'
  size?: 'large' | 'middle' | 'small'
}

interface DateFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  format?: string
  showTime?: boolean
  picker?: 'date' | 'week' | 'month' | 'quarter' | 'year'
  disabledDate?: (current: Date | null) => boolean
}

interface TimeFieldProps<T = Record<string, unknown>> extends BaseFieldProps<T> {
  format?: string
  hourStep?: number
  minuteStep?: number
  secondStep?: number
  use12Hours?: boolean
}

/**
 * Campo de entrada de texto
 */
export const InputField: React.FC<InputFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  type = 'text',
  maxLength,
  showCount,
  prefix,
  suffix,
  addonBefore,
  addonAfter,
  onKeyDown
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          if (type === 'password') {
            return (
              <Input.Password
                {...field}
                placeholder={placeholder}
                disabled={disabled}
                maxLength={maxLength}
                showCount={showCount}
                prefix={prefix}
                suffix={suffix}
                addonBefore={addonBefore}
                addonAfter={addonAfter}
                onKeyDown={onKeyDown}
                iconRender={(visible) => (visible ? <EyeTwoTone /> : <EyeInvisibleOutlined />)}
              />
            )
          }
          
          return (
            <Input
              {...field}
              type={type}
              placeholder={placeholder}
              disabled={disabled}
              maxLength={maxLength}
              showCount={showCount}
              prefix={prefix}
              suffix={suffix}
              addonBefore={addonBefore}
              addonAfter={addonAfter}
              onKeyDown={onKeyDown}
            />
          )
        }}
      />
    </Form.Item>
  )
}

/**
 * Campo de área de texto
 */
export const TextAreaField: React.FC<TextAreaFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  rows = 4,
  maxLength,
  showCount,
  autoSize
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TextArea
            {...field}
            placeholder={placeholder}
            disabled={disabled}
            rows={rows}
            maxLength={maxLength}
            showCount={showCount}
            autoSize={autoSize}
          />
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo de selección
 */
export const SelectField: React.FC<SelectFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  options,
  mode,
  allowClear = true,
  showSearch = false,
  filterOption,
  loading = false
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Select
            {...field}
            placeholder={placeholder}
            disabled={disabled}
            mode={mode}
            allowClear={allowClear}
            showSearch={showSearch}
            filterOption={filterOption}
            loading={loading}
          >
            {options.map((option) => (
              <Option
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </Option>
            ))}
          </Select>
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo numérico
 */
export const NumberField: React.FC<NumberFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  min,
  max,
  step,
  precision,
  formatter,
  parser,
  prefix,
  suffix
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <InputNumber
            {...field}
            placeholder={placeholder}
            disabled={disabled}
            min={min}
            max={max}
            step={step}
            precision={precision}
            formatter={formatter}
            parser={parser}
            prefix={prefix}
            suffix={suffix}
            style={{ width: '100%' }}
          />
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo de interruptor
 */
export const SwitchField: React.FC<SwitchFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  help,
  className,
  checkedChildren,
  unCheckedChildren,
  size = 'default'
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
      valuePropName="checked"
    >
      <Controller
        name={name}
        control={control}
        render={({ field: { value, onChange, ...field } }) => (
          <Switch
            {...field}
            checked={value}
            onChange={onChange}
            disabled={disabled}
            checkedChildren={checkedChildren}
            unCheckedChildren={unCheckedChildren}
            size={size}
          />
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo de checkbox
 */
export const CheckboxField: React.FC<CheckboxFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  help,
  className,
  options,
  children
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
      valuePropName={options ? undefined : "checked"}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => {
          if (options) {
            return (
              <CheckboxGroup
                {...field}
                disabled={disabled}
                options={options}
              />
            )
          }
          
          return (
            <Checkbox
              {...field}
              checked={field.value}
              disabled={disabled}
            >
              {children}
            </Checkbox>
          )
        }}
      />
    </Form.Item>
  )
}

/**
 * Campo de radio
 */
export const RadioField: React.FC<RadioFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  help,
  className,
  options,
  optionType = 'default',
  buttonStyle = 'outline',
  size = 'middle'
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <RadioGroup
            {...field}
            disabled={disabled}
            optionType={optionType}
            buttonStyle={buttonStyle}
            size={size}
          >
            {options.map((option) => (
              <Radio
                key={option.value}
                value={option.value}
                disabled={option.disabled}
              >
                {option.label}
              </Radio>
            ))}
          </RadioGroup>
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo de fecha
 */
export const DateField: React.FC<DateFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  format = 'DD/MM/YYYY',
  showTime = false,
  picker = 'date',
  disabledDate
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <DatePicker
            {...field}
            placeholder={placeholder}
            disabled={disabled}
            format={format}
            showTime={showTime}
            picker={picker}
            disabledDate={disabledDate}
            style={{ width: '100%' }}
          />
        )}
      />
    </Form.Item>
  )
}

/**
 * Campo de hora
 */
export const TimeField: React.FC<TimeFieldProps> = ({
  name,
  label,
  control,
  error,
  required = false,
  disabled = false,
  placeholder,
  help,
  className,
  format = 'HH:mm',
  hourStep = 1,
  minuteStep = 1,
  secondStep = 1,
  use12Hours = false
}) => {
  return (
    <Form.Item
      label={label}
      required={required}
      validateStatus={error ? 'error' : ''}
      help={error?.message || help}
      className={className}
    >
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <TimePicker
            {...field}
            placeholder={placeholder}
            disabled={disabled}
            format={format}
            hourStep={hourStep}
            minuteStep={minuteStep}
            secondStep={secondStep}
            use12Hours={use12Hours}
            style={{ width: '100%' }}
          />
        )}
      />
    </Form.Item>
  )
}