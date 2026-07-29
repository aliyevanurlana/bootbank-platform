import { useState } from 'react';
import { Card, Typography, Steps, Form, Select, InputNumber, Radio, Button, Space, Row, Col, Result, Divider, message, Tag, theme } from 'antd';
import {
  WalletOutlined,
  DollarOutlined,
  CalendarOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { depositService } from '../../services/deposits/depositService';

const { Title, Text, Paragraph } = Typography;

const depositTypes = [
  { key: 'term', label: 'Müddətli Depozit', desc: 'Sabit müddət, yüksək faiz dərəcəsi', rate: '12.5%', icon: '📋', color: '#1890ff' },
  { key: 'demand', label: 'Tələbli Depozit', desc: 'İstənilən vaxt çıxarıla bilər', rate: '2.0%', icon: '💰', color: '#52c41a' },
  { key: 'savings', label: 'Əmanət Hesabı', desc: 'Orta müddətli əmanət', rate: '8.0%', icon: '🏦', color: '#fa8c16' },
  { key: 'certificate', label: 'Depozit Sertifikatı', desc: 'Yüksək məbləğ, yüksək gəlir', rate: '10.0%', icon: '📜', color: '#722ed1' },
];

const currencyOptions = [
  { value: 'AZN', label: 'AZN — Azərbaycan Manatı', symbol: '₼' },
  { value: 'USD', label: 'USD — ABŞ Dolları', symbol: '$' },
  { value: 'EUR', label: 'EUR — Avro', symbol: '€' },
];

const paymentMethods = [
  { value: 'monthly', label: 'Aylıq ödəniş' },
  { value: 'quarterly', label: 'Rüblük ödəniş' },
  { value: 'endOfTerm', label: 'Müddət sonunda' },
  { value: 'capitalize', label: 'Kapitalizasiya' },
];

export function OpenDeposit() {
  const { token } = theme.useToken();
  const [current, setCurrent] = useState(0);
  const [depositType, setDepositType] = useState('');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const selectedType = depositTypes.find((t) => t.key === depositType);
  const formValues = Form.useWatch([], form);

  const getRate = () => {
    const rateMap: Record<string, number> = { term: 12.5, demand: 2.0, savings: 8.0, certificate: 10.0 };
    return rateMap[depositType] || 0;
  };

  const calcInterest = () => {
    const amount = formValues?.amount || 0;
    const term = formValues?.term || 0;
    const rate = getRate();
    return Math.round((amount * rate * term) / (12 * 100));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const values = form.getFieldsValue();
      await depositService.openDeposit({
        type: depositType,
        amount: values.amount,
        currency: values.currency,
        term: values.term,
        paymentMethod: values.paymentMethod,
      });
      setSuccess(true);
      message.success('Depozit uğurla açıldı!');
    } catch {
      message.error('Depozit açılarkən xəta baş verdi');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <Card style={{ maxWidth: 600, margin: '0 auto' }}>
        <Result
          status="success"
          title="Depozit Uğurla Açıldı!"
          subTitle={`${selectedType?.label} — ${formValues?.currency} ${formValues?.amount?.toLocaleString()}`}
          extra={[
            <Button type="primary" key="deposits" onClick={() => navigate('/deposits/my-deposits')}>Depozitlərə Bax</Button>,
            <Button key="new" onClick={() => { setSuccess(false); setCurrent(0); setDepositType(''); form.resetFields(); }}>Yeni Depozit</Button>,
          ]}
        />
      </Card>
    );
  }

  const steps = [
    { title: 'Növ', icon: <WalletOutlined /> },
    { title: 'Parametrlər', icon: <DollarOutlined /> },
    { title: 'Ödəniş', icon: <CalendarOutlined /> },
    { title: 'Təsdiq', icon: <CheckCircleOutlined /> },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>Yeni Depozit Aç</Title>
        <Text type="secondary">Depozit növünü seçin və parametrləri təyin edin</Text>
      </div>

      <Card>
        <Steps current={current} items={steps} style={{ marginBottom: 32 }} />

        <Form form={form} layout="vertical" style={{ maxWidth: 700, margin: '0 auto' }}>
          {/* Step 0: Type Selection */}
          {current === 0 && (
            <Row gutter={[16, 16]}>
              {depositTypes.map((type) => (
                <Col xs={24} sm={12} key={type.key}>
                  <Card
                    hoverable
                    onClick={() => setDepositType(type.key)}
                    style={{
                      border: depositType === type.key ? `2px solid ${type.color}` : `1px solid ${token.colorBorder}`,
                      background: depositType === type.key ? `${type.color}08` : token.colorBgContainer,
                      transition: 'all 0.3s',
                    }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 40, marginBottom: 8 }}>{type.icon}</div>
                      <Title level={5} style={{ marginBottom: 4 }}>{type.label}</Title>
                      <Paragraph type="secondary" style={{ marginBottom: 8, fontSize: 13 }}>{type.desc}</Paragraph>
                      <Tag color={type.color} style={{ fontSize: 14, padding: '2px 12px' }}>Faiz: {type.rate}</Tag>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {/* Step 1: Amount & Currency */}
          {current === 1 && (
            <Space direction="vertical" size="large" style={{ width: '100%' }}>
              <Form.Item name="currency" label="Valyuta" rules={[{ required: true, message: 'Valyuta seçin' }]}>
                <Select placeholder="Valyuta seçin" size="large">
                  {currencyOptions.map((c) => (
                    <Select.Option key={c.value} value={c.value}>{c.label}</Select.Option>
                  ))}
                </Select>
              </Form.Item>
              <Form.Item name="amount" label="Məbləğ" rules={[{ required: true, message: 'Məbləğ daxil edin' }]}>
                <InputNumber
                  min={100}
                  max={1000000}
                  step={500}
                  style={{ width: '100%' }}
                  size="large"
                  placeholder="Minimum 100"
                  formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                />
              </Form.Item>
              <Form.Item name="term" label="Müddət (ay)" rules={[{ required: true, message: 'Müddət daxil edin' }]}>
                <Radio.Group>
                  {[3, 6, 12, 18, 24, 36].map((m) => (
                    <Radio.Button key={m} value={m}>{m} ay</Radio.Button>
                  ))}
                </Radio.Group>
              </Form.Item>
            </Space>
          )}

          {/* Step 2: Payment Method */}
          {current === 2 && (
            <Form.Item name="paymentMethod" label="Faiz Ödəniş Metodu" rules={[{ required: true, message: 'Ödəniş metodu seçin' }]}>
              <Radio.Group style={{ width: '100%' }}>
                <Space direction="vertical" style={{ width: '100%' }}>
                  {paymentMethods.map((pm) => (
                    <Card
                      key={pm.value}
                      size="small"
                      hoverable
                      style={{
                        border: formValues?.paymentMethod === pm.value ? `2px solid ${token.colorPrimary}` : `1px solid ${token.colorBorder}`,
                        transition: 'all 0.3s',
                      }}
                    >
                      <Radio value={pm.value}>
                        <Text strong>{pm.label}</Text>
                      </Radio>
                    </Card>
                  ))}
                </Space>
              </Radio.Group>
            </Form.Item>
          )}

          {/* Step 3: Confirmation */}
          {current === 3 && (
            <Card style={{ background: token.colorPrimaryBg, border: `1px solid ${token.colorPrimary}` }}>
              <Title level={4} style={{ textAlign: 'center', marginBottom: 24 }}>Depozit Xülasəsi</Title>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Text type="secondary">Depozit Növü</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{selectedType?.label}</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Valyuta</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{formValues?.currency}</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Məbləğ</Text>
                  <div style={{ fontWeight: 600, fontSize: 18, color: token.colorPrimary }}>
                    {currencyOptions.find((c) => c.value === formValues?.currency)?.symbol}
                    {formValues?.amount?.toLocaleString()}
                  </div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Müddət</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{formValues?.term} ay</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Faiz Dərəcəsi</Text>
                  <div style={{ fontWeight: 600, fontSize: 15, color: token.colorSuccess }}>{getRate()}%</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Ödəniş Metodu</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>
                    {paymentMethods.find((p) => p.value === formValues?.paymentMethod)?.label}
                  </div>
                </Col>
              </Row>
              <Divider />
              <div style={{ textAlign: 'center' }}>
                <Text type="secondary">Təxmini Gəlir</Text>
                <div style={{ fontSize: 24, fontWeight: 700, color: '#722ed1' }}>
                  {currencyOptions.find((c) => c.value === formValues?.currency)?.symbol}
                  {calcInterest().toLocaleString()}
                </div>
              </div>
            </Card>
          )}

          {/* Navigation Buttons */}
          <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
            <Button
              disabled={current === 0}
              onClick={() => setCurrent(current - 1)}
            >
              Geri
            </Button>
            <Space>
              {current < 3 ? (
                <Button
                  type="primary"
                  disabled={current === 0 && !depositType}
                  onClick={() => {
                    if (current === 0) {
                      setCurrent(1);
                    } else {
                      form.validateFields().then(() => setCurrent(current + 1)).catch(() => {});
                    }
                  }}
                >
                  Növbəti
                </Button>
              ) : (
                <Button type="primary" loading={submitting} onClick={handleSubmit}>
                  Depozit Aç
                </Button>
              )}
            </Space>
          </div>
        </Form>
      </Card>
    </Space>
  );
}
