import React from 'react'
import { Spin } from 'antd'

interface LoadingSpinnerProps {
  size?: 'small' | 'default' | 'large'
  tip?: string
  className?: string
}

const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({ 
  size = 'large', 
  tip = 'Cargando...', 
  className = '' 
}) => {
  return (
    <div className={`flex items-center justify-center min-h-screen ${className}`}>
      <Spin size={size} spinning={true}>
        <div className="min-h-[200px] flex items-center justify-center">
          {tip && <span className="text-gray-500 mt-4">{tip}</span>}
        </div>
      </Spin>
    </div>
  )
}

export default LoadingSpinner