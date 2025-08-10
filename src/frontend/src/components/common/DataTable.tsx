import React, { useState, useMemo } from 'react'
import {
  Table,
  Input,
  Button,
  Space,
  Dropdown,
  Tooltip,
  Tag,
  Typography,
  Card,
  Row,
  Col,
  Divider
} from 'antd'
import type { TableProps, ColumnType } from 'antd/es/table'
import {
  SearchOutlined,
  FilterOutlined,
  DownloadOutlined,
  ReloadOutlined,
  SettingOutlined,
  EyeOutlined,
  EditOutlined,
  DeleteOutlined,
  MoreOutlined
} from '@ant-design/icons'
import { PAGINATION } from '@/utils/constants'
import { formatDate, formatCurrency, formatNumber } from '@/utils/format'

const { Search } = Input
const { Text } = Typography

interface DataTableColumn<T> extends Omit<ColumnType<T>, 'render'> {
  key: string
  title: string
  dataIndex?: keyof T | string[]
  type?: 'text' | 'number' | 'currency' | 'date' | 'datetime' | 'boolean' | 'tag' | 'actions'
  searchable?: boolean
  filterable?: boolean
  sortable?: boolean
  format?: (value: unknown, record: T) => React.ReactNode
  render?: (value: unknown, record: T, index: number) => React.ReactNode
  width?: number | string
  fixed?: 'left' | 'right'
  ellipsis?: boolean
  copyable?: boolean
  editable?: boolean
  align?: 'left' | 'center' | 'right'
}

interface ActionButton<T = Record<string, unknown>> {
  key: string
  label: string
  icon?: React.ReactNode
  onClick: (record: T) => void
  disabled?: (record: T) => boolean
  visible?: (record: T) => boolean
  type?: 'primary' | 'default' | 'dashed' | 'link' | 'text'
  danger?: boolean
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[]
  data: T[]
  loading?: boolean
  rowKey?: string | ((record: T) => string)
  title?: string
  description?: string
  searchable?: boolean
  searchPlaceholder?: string
  filterable?: boolean
  exportable?: boolean
  refreshable?: boolean
  selectable?: boolean
  pagination?: boolean | TableProps<T>['pagination']
  actions?: ActionButton<T>[]
  rowActions?: ActionButton<T>[]
  onSearch?: (value: string) => void
  onRefresh?: () => void
  onExport?: () => void
  onSelectionChange?: (selectedRowKeys: React.Key[], selectedRows: T[]) => void
  className?: string
  size?: 'small' | 'middle' | 'large'
  bordered?: boolean
  showHeader?: boolean
  scroll?: { x?: number | string; y?: number | string }
  expandable?: TableProps<T>['expandable']
  summary?: TableProps<T>['summary']
}

export function DataTable<T extends Record<string, unknown>>({
  columns,
  data,
  loading = false,
  rowKey = 'id',
  title,
  description,
  searchable = true,
  searchPlaceholder = 'Buscar...',
  filterable = true,
  exportable = false,
  refreshable = true,
  selectable = false,
  pagination = true,
  actions = [],
  rowActions = [],
  onSearch,
  onRefresh,
  onExport,
  onSelectionChange,
  className,
  size = 'middle',
  bordered = false,
  showHeader = true,
  scroll,
  expandable,
  summary
}: DataTableProps<T>) {
  const [searchValue, setSearchValue] = useState('')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [filteredData, setFilteredData] = useState<T[]>(data)

  // Filtrar datos basado en búsqueda
  const searchFilteredData = useMemo(() => {
    if (!searchValue || !searchable) return filteredData

    const searchableColumns = columns.filter(col => col.searchable !== false)
    
    return filteredData.filter(record => {
      return searchableColumns.some(column => {
        const value = getColumnValue(record, column.dataIndex)
        return value?.toString().toLowerCase().includes(searchValue.toLowerCase())
      })
    })
  }, [filteredData, searchValue, columns, searchable])

  // Obtener valor de columna
  const getColumnValue = (record: T, dataIndex: keyof T | string[]) => {
    if (Array.isArray(dataIndex)) {
      return dataIndex.reduce((obj, key) => obj?.[key], record)
    }
    return record[dataIndex]
  }

  // Formatear valor según tipo
  const formatValue = (value: unknown, type: string) => {
    if (value === null || value === undefined) return '-'

    switch (type) {
      case 'currency':
        return formatCurrency(value)
      case 'number':
        return formatNumber(value)
      case 'date':
        return formatDate(value)
      case 'datetime':
        return formatDate(value, {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })
      case 'boolean':
        return value ? <Tag color="green">Sí</Tag> : <Tag color="red">No</Tag>
      case 'tag':
        return <Tag>{value}</Tag>
      default:
        return value
    }
  }

  // Procesar columnas
  const processedColumns: ColumnType<T>[] = useMemo(() => {
    const cols = columns.map(column => {
      const { type = 'text', format, render, sortable = true, ...rest } = column

      const processedColumn: ColumnType<T> = {
        ...rest,
        sorter: sortable ? (a: T, b: T) => {
          const aVal = getColumnValue(a, column.dataIndex)
          const bVal = getColumnValue(b, column.dataIndex)
          
          if (type === 'number' || type === 'currency') {
            return (aVal || 0) - (bVal || 0)
          }
          
          return String(aVal || '').localeCompare(String(bVal || ''))
        } : false,
        render: render || ((value: unknown, record: T, index: number) => {
          if (format) {
            return format(value, record)
          }
          return formatValue(value, type)
        })
      }

      return processedColumn
    })

    // Agregar columna de acciones si hay rowActions
    if (rowActions.length > 0) {
      cols.push({
        key: 'actions',
        title: 'Acciones',
        width: 120,
        fixed: 'right',
        render: (_, record) => (
          <Space size="small">
            {rowActions
              .filter(action => action.visible ? action.visible(record) : true)
              .slice(0, 2)
              .map(action => (
                <Tooltip key={action.key} title={action.label}>
                  <Button
                    type={action.type || 'text'}
                    icon={action.icon}
                    size="small"
                    danger={action.danger}
                    disabled={action.disabled ? action.disabled(record) : false}
                    onClick={() => action.onClick(record)}
                  />
                </Tooltip>
              ))
            }
            {rowActions.length > 2 && (
              <Dropdown
                menu={{
                  items: rowActions
                    .slice(2)
                    .filter(action => action.visible ? action.visible(record) : true)
                    .map(action => ({
                      key: action.key,
                      label: action.label,
                      icon: action.icon,
                      danger: action.danger,
                      disabled: action.disabled ? action.disabled(record) : false,
                      onClick: () => action.onClick(record)
                    }))
                }}
                trigger={['click']}
              >
                <Button type="text" icon={<MoreOutlined />} size="small" />
              </Dropdown>
            )}
          </Space>
        )
      })
    }

    return cols
  }, [columns, rowActions])

  // Configuración de selección
  const rowSelection = selectable ? {
    selectedRowKeys,
    onChange: (keys: React.Key[], rows: T[]) => {
      setSelectedRowKeys(keys)
      onSelectionChange?.(keys, rows)
    },
    getCheckboxProps: (record: T) => ({
      name: record.name || record.id || 'checkbox'
    })
  } : undefined

  // Configuración de paginación
  const paginationConfig = pagination === true ? {
    showSizeChanger: true,
    showQuickJumper: true,
    showTotal: (total: number, range: [number, number]) => 
      `${range[0]}-${range[1]} de ${total} elementos`,
    pageSizeOptions: PAGINATION.PAGE_SIZE_OPTIONS.map(String),
    defaultPageSize: PAGINATION.DEFAULT_PAGE_SIZE
  } : pagination

  // Manejar búsqueda
  const handleSearch = (value: string) => {
    setSearchValue(value)
    onSearch?.(value)
  }

  // Manejar actualización
  const handleRefresh = () => {
    setSearchValue('')
    setSelectedRowKeys([])
    onRefresh?.()
  }

  // Renderizar barra de herramientas
  const renderToolbar = () => {
    if (!searchable && !filterable && !exportable && !refreshable && actions.length === 0) {
      return null
    }

    return (
      <Row justify="space-between" align="middle" className="mb-4">
        <Col flex="auto">
          <Space>
            {searchable && (
              <Search
                placeholder={searchPlaceholder}
                allowClear
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                onSearch={handleSearch}
                style={{ width: 300 }}
              />
            )}
            {filterable && (
              <Button icon={<FilterOutlined />}>
                Filtros
              </Button>
            )}
          </Space>
        </Col>
        <Col>
          <Space>
            {actions.map(action => (
              <Button
                key={action.key}
                type={action.type}
                icon={action.icon}
                danger={action.danger}
                onClick={() => action.onClick(selectedRowKeys)}
                disabled={action.disabled ? action.disabled(selectedRowKeys) : false}
              >
                {action.label}
              </Button>
            ))}
            {exportable && (
              <Button icon={<DownloadOutlined />} onClick={onExport}>
                Exportar
              </Button>
            )}
            {refreshable && (
              <Button icon={<ReloadOutlined />} onClick={handleRefresh}>
                Actualizar
              </Button>
            )}
            <Button icon={<SettingOutlined />} type="text">
              Configurar
            </Button>
          </Space>
        </Col>
      </Row>
    )
  }

  // Renderizar información de selección
  const renderSelectionInfo = () => {
    if (!selectable || selectedRowKeys.length === 0) return null

    return (
      <div className="mb-4">
        <Text type="secondary">
          {selectedRowKeys.length} elemento(s) seleccionado(s)
        </Text>
        <Button
          type="link"
          size="small"
          onClick={() => setSelectedRowKeys([])}
        >
          Limpiar selección
        </Button>
      </div>
    )
  }

  return (
    <Card className={className}>
      {(title || description) && (
        <div className="mb-4">
          {title && <Typography.Title level={4}>{title}</Typography.Title>}
          {description && <Text type="secondary">{description}</Text>}
          <Divider />
        </div>
      )}
      
      {renderToolbar()}
      {renderSelectionInfo()}
      
      <Table<T>
        columns={processedColumns}
        dataSource={searchFilteredData}
        rowKey={rowKey}
        loading={loading}
        pagination={paginationConfig}
        rowSelection={rowSelection}
        size={size}
        bordered={bordered}
        showHeader={showHeader}
        scroll={scroll}
        expandable={expandable}
        summary={summary}
      />
    </Card>
  )
}

// Componentes de acciones predefinidas
export const TableActions = {
  view: <T = Record<string, unknown>>(onClick: (record: T) => void): ActionButton<T> => ({
    key: 'view',
    label: 'Ver',
    icon: <EyeOutlined />,
    onClick
  }),

  edit: <T = Record<string, unknown>>(onClick: (record: T) => void): ActionButton<T> => ({
    key: 'edit',
    label: 'Editar',
    icon: <EditOutlined />,
    onClick
  }),

  delete: <T = Record<string, unknown>>(onClick: (record: T) => void): ActionButton<T> => ({
    key: 'delete',
    label: 'Eliminar',
    icon: <DeleteOutlined />,
    onClick,
    danger: true
  })
}

export default DataTable