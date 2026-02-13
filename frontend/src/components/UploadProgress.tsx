import { useState, useEffect } from 'react';
import { Upload, Progress, Button, Card, Space, message, List, Tag } from 'antd';
import { UploadOutlined, CloudUploadOutlined, DeleteOutlined, FileOutlined, CheckCircleOutlined } from '@ant-design/icons';
import type { UploadChangeParam, UploadFile } from 'antd/es/upload';

interface UploadProgressProps {
  accept?: string;
  maxSize?: number; // in MB
  maxCount?: number;
  onUploadSuccess?: (files: string[]) => void;
  action?: string;
  headers?: Record<string, string>;
  disabled?: boolean;
}

const UploadProgress = ({
  accept = '*',
  maxSize = 10,
  maxCount = 5,
  onUploadSuccess,
  action,
  headers,
  disabled = false,
}: UploadProgressProps) => {
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploadProgress, setUploadProgress] = useState<Record<string, number>>({});
  const [uploading, setUploading] = useState(false);

  const beforeUpload = (file: UploadFile) => {
    // Check file size
    const isLtM = file.size / 1024 / 1024 < maxSize;
    if (!isLtM) {
      message.error(`文件大小不能超过 ${maxSize}MB`);
    }
    return isLtM;
  };

  const handleChange = (info: UploadChangeParam) => {
    const { file, fileList } = info;

    // Update progress
    if (file.status === 'uploading') {
      setUploadProgress((prev) => ({
        ...prev,
        [file.uid]: file.percent || 0,
      }));
    }

    // Upload completed
    if (file.status === 'done') {
      setUploadProgress((prev) => {
        const newProgress = { ...prev };
        delete newProgress[file.uid];
        return newProgress;
      });

      if (file.response) {
        message.success(`${file.name} 上传成功`);
      } else {
        message.error(`${file.name} 上传失败`);
      }
    }

    // Update file list
    setFileList(fileList);

    // All uploads completed
    if (info.file.status === 'removed') {
      setUploadProgress((prev) => {
        const newProgress = { ...prev };
        delete newProgress[file.uid];
        return newProgress;
      });
    }

    // Check if all uploads are done
    const allDone = fileList.every(
      (f) => f.status === 'done' || f.status === 'error'
    );

    if (allDone && fileList.length > 0) {
      setUploading(false);

      // Extract URLs from response
      const urls = fileList
        .filter((f) => f.status === 'done' && f.response)
        .map((f) => f.response?.url || f.response?.fileUrl)
        .filter(Boolean);

      if (urls.length > 0 && onUploadSuccess) {
        onUploadSuccess(urls);
      }
    }
  };

  const handleRemove = (file: UploadFile) => {
    setFileList((prev) => prev.filter((f) => f.uid !== file.uid));
    setUploadProgress((prev) => {
      const newProgress = { ...prev };
      delete newProgress[file.uid];
      return newProgress;
    });
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const f = (bytes / Math.pow(k, i)).toFixed(2);
    return `${parseFloat(f)} ${sizes[i]}`;
  };

  const getProgressStatus = (percent: number) => {
    if (percent >= 100) return 'success';
    if (percent > 0) return 'active';
    return 'normal';
  };

  return (
    <Card
      title={
        <Space>
          <CloudUploadOutlined />
          文件上传
        </Space>
      }
      style={{ width: '100%' }}
    >
      <Upload
        accept={accept}
        action={action}
        headers={headers}
        fileList={fileList}
        beforeUpload={beforeUpload}
        onChange={handleChange}
        onRemove={handleRemove}
        multiple
        disabled={disabled || uploading}
        maxCount={maxCount}
        style={{ width: '100%' }}
      >
        <Button
          icon={<UploadOutlined />}
          loading={uploading}
          disabled={disabled || fileList.length >= maxCount}
        >
          {uploading ? '上传中...' : '选择文件'}
        </Button>
      </Upload>

      {/* Upload Progress List */}
      {Object.keys(uploadProgress).length > 0 && (
        <div style={{ marginTop: '16px' }}>
          <div style={{ marginBottom: '8px', color: '#8c8c8c', fontSize: '14px' }}>
            上传进度
          </div>
          <List
            dataSource={fileList.filter((f) => uploadProgress[f.uid] !== undefined)}
            renderItem={(file) => {
              const progress = uploadProgress[file.uid] || 0;
              const fileName = file.name;
              const fileSize = formatFileSize(file.size || 0);

              return (
                <List.Item
                  key={file.uid}
                  style={{
                    padding: '12px 0',
                    borderBottom: '1px solid #f0f0f0',
                  }}
                >
                  <div style={{ width: '100%', paddingRight: '16px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', marginBottom: '8px' }}>
                      <FileOutlined style={{ marginRight: '8px', color: '#1890ff' }} />
                      <span style={{ flex: 1, fontWeight: 500 }}>
                        {fileName}
                      </span>
                      <Tag color="blue" style={{ marginLeft: '8px' }}>
                        {fileSize}
                      </Tag>
                      {progress >= 100 && (
                        <Tag color="success" icon={<CheckCircleOutlined />}>
                          完成
                        </Tag>
                      )}
                    </div>

                    <Progress
                      percent={Math.round(progress)}
                      status={getProgressStatus(progress)}
                      strokeColor={{
                        0: '#1890ff',
                        100: '#52c41a',
                      }[progress as keyof typeof strokeColor] || undefined}
                      style={{ marginBottom: 0 }}
                    />
                  </div>
                </List.Item>
              );
            }}
          />
        </div>
      )}

      {/* File List Summary */}
      {fileList.length > 0 && Object.keys(uploadProgress).length === 0 && (
        <div style={{ marginTop: '16px', padding: '12px', background: '#f6ffed', borderRadius: '4px' }}>
          <Space direction="vertical" size="small" style={{ width: '100%' }}>
            <div style={{ fontSize: '14px', color: '#52c41a' }}>
              <CheckCircleOutlined style={{ marginRight: '8px' }} />
              已选择 {fileList.length} 个文件
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              总大小：{formatFileSize(fileList.reduce((sum, f) => sum + (f.size || 0), 0))}
            </div>
          </Space>
        </div>
      )}

      {/* Upload Tips */}
      {fileList.length === 0 && (
        <div style={{ marginTop: '16px', padding: '12px', background: '#f0f2f5', borderRadius: '4px' }}>
          <Space direction="vertical" size="small">
            <div style={{ fontSize: '14px', fontWeight: 500, color: '#1890ff' }}>
              上传说明：
            </div>
            <ul style={{ margin: 0, paddingLeft: '20px', color: '#8c8c8c', fontSize: '12px' }}>
              <li>单个文件最大 {maxSize}MB</li>
              <li>最多可上传 {maxCount} 个文件</li>
              <li>支持格式：{accept}</li>
            </ul>
          </Space>
        </div>
      )}
    </Card>
  );
};

export default UploadProgress;
