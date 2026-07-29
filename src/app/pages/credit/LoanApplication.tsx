import { useState } from 'react';
import { Card, Typography, Steps, Form, Input, Select, InputNumber, Radio, Button, Space, Row, Col, Result, Divider, message, theme } from 'antd';
import {
  UserOutlined,
  DollarOutlined,
  FileTextOutlined,
  CheckCircleOutlined,
  ShoppingOutlined,
  HomeOutlined,
  CarOutlined,
  BankOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router';
import { creditService } from '../../services/credit/creditService';

const { Title, Text, Paragraph } = Typography;

const loanTypes = [
  { key: 'consumer', label: 'İstehlak Krediti', desc: 'Şəxsi ehtiyaclar üçün', icon: <ShoppingOutlined />, color: '#1890ff', maxAmount: 50000, rate: 18 },
  { key: 'mortgage', label: 'İpoteka Krediti', desc: 'Mənzil alışı üçün', icon: <HomeOutlined />, color: '#52c41a', maxAmount: 300000, rate: 8 },
  { key: 'auto', label: 'Avto Kredit', desc: 'Avtomobil alışı üçün', icon: <CarOutlined />, color: '#fa8c16', maxAmount: 80000, rate: 12 },
  { key: 'business', label: 'Biznes Krediti', desc: 'Biznes inkişafı üçün', icon: <BankOutlined />, color: '#722ed1', maxAmount: 200000, rate: 14 },
];

export function LoanApplication() {
  const { token } = theme.useToken();
  const [current, setCurrent] = useState(0);
  const [loanType, setLoanType] = useState('');
  const [form] = Form.useForm();
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();

  const selectedType = loanTypes.find((t) => t.key === loanType);
  const formValues = Form.useWatch([], form);

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const values = form.getFieldsValue();
      await creditService.applyForLoan({
        type: loanType,
        amount: values.amount,
        term: values.term,
        purpose: values.purpose || '',
      });
      setSuccess(true);
      message.success('Kredit müraciəti uğurla göndərildi!');
    } catch {
      message.error('Müraciət göndərilərkən xəta baş verdi');
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <Card style={{ maxWidth: 600, margin: '0 auto' }}>
        <Result
          status="success"
          title="Müraciət Qəbul Edildi!"
          subTitle="Müraciətiniz 1-3 iş günü ərzində baxılacaq. Nəticə barədə bildiriş alacaqsınız."
          extra={[
            <Button type="primary" key="loans" onClick={() => navigate('/credit/my-loans')}>Kreditlərə Bax</Button>,
            <Button key="new" onClick={() => { setSuccess(false); setCurrent(0); setLoanType(''); form.resetFields(); }}>Yeni Müraciət</Button>,
          ]}
        />
      </Card>
    );
  }

  const steps = [
    { title: 'Kredit Növü', icon: <FileTextOutlined /> },
    { title: 'Şəxsi Məlumatlar', icon: <UserOutlined /> },
    { title: 'Maliyyə', icon: <DollarOutlined /> },
    { title: 'Kredit Detalları', icon: <ShoppingOutlined /> },
    { title: 'Təsdiq', icon: <CheckCircleOutlined /> },
  ];

  return (
    <Space direction="vertical" size="large" style={{ width: '100%' }}>
      <div>
        <Title level={3} style={{ marginBottom: 4 }}>Kredit Müraciəti</Title>
        <Text type="secondary">Kredit növünü seçin və müraciəti tamamlayın</Text>
      </div>

      <Card>
        <Steps current={current} items={steps} size="small" style={{ marginBottom: 32 }} />

        <Form form={form} layout="vertical" style={{ maxWidth: 700, margin: '0 auto' }}>
          {/* Step 0: Loan Type */}
          {current === 0 && (
            <Row gutter={[16, 16]}>
              {loanTypes.map((type) => (
                <Col xs={24} sm={12} key={type.key}>
                  <Card
                    hoverable
                    onClick={() => setLoanType(type.key)}
                    style={{
                      border: loanType === type.key ? `2px solid ${type.color}` : `1px solid ${token.colorBorder}`,
                      background: loanType === type.key ? `${type.color}08` : token.colorBgContainer,
                      transition: 'all 0.3s',
                    }}
                  >
                    <div style={{ textAlign: 'center' }}>
                      <div style={{ fontSize: 36, color: type.color, marginBottom: 8 }}>{type.icon}</div>
                      <Title level={5} style={{ marginBottom: 4 }}>{type.label}</Title>
                      <Paragraph type="secondary" style={{ marginBottom: 8, fontSize: 13 }}>{type.desc}</Paragraph>
                      <div>
                        <Text type="secondary" style={{ fontSize: 12 }}>Max: ₼{type.maxAmount.toLocaleString()} | Faiz: {type.rate}%</Text>
                      </div>
                    </div>
                  </Card>
                </Col>
              ))}
            </Row>
          )}

          {/* Step 1: Personal Info */}
          {current === 1 && (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="firstName" label="Ad" rules={[{ required: true, message: 'Ad daxil edin' }]}>
                    <Input placeholder="Adınız" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="lastName" label="Soyad" rules={[{ required: true, message: 'Soyad daxil edin' }]}>
                    <Input placeholder="Soyadınız" size="large" />
                  </Form.Item>
                </Col>
              </Row>
              <Form.Item name="fin" label="FİN kod" rules={[{ required: true, message: 'FİN kod daxil edin' }, { len: 7, message: 'FİN 7 simvol olmalıdır' }]}>
                <Input placeholder="AB12345" maxLength={7} size="large" />
              </Form.Item>
              <Row gutter={16}>
                <Col xs={24} sm={12}>
                  <Form.Item name="phone" label="Telefon" rules={[{ required: true, message: 'Telefon daxil edin' }]}>
                    <Input placeholder="+994 XX XXX XX XX" size="large" />
                  </Form.Item>
                </Col>
                <Col xs={24} sm={12}>
                  <Form.Item name="email" label="Email" rules={[{ type: 'email', message: 'Düzgün email daxil edin' }]}>
                    <Input placeholder="email@example.com" size="large" />
                  </Form.Item>
                </Col>
              </Row>
            </Space>
          )}

          {/* Step 2: Financial Info */}
          {current === 2 && (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Form.Item name="employment" label="Məşğuliyyət" rules={[{ required: true, message: 'Məşğuliyyət seçin' }]}>
                <Select placeholder="Seçin" size="large">
                  <Select.Option value="employed">Muzdlu işçi</Select.Option>
                  <Select.Option value="self_employed">Sahibkar</Select.Option>
                  <Select.Option value="retired">Pensiyaçı</Select.Option>
                  <Select.Option value="student">Tələbə</Select.Option>
                </Select>
              </Form.Item>
              <Form.Item name="income" label="Aylıq gəlir (₼)" rules={[{ required: true, message: 'Gəlir daxil edin' }]}>
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  size="large"
                  placeholder="Aylıq gəlir"
                  formatter={(value) => `₼ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/₼\s?|(,*)/g, '') || 0)}
                />
              </Form.Item>
              <Form.Item name="expenses" label="Aylıq xərclər (₼)">
                <InputNumber
                  min={0}
                  style={{ width: '100%' }}
                  size="large"
                  placeholder="Aylıq xərclər (isteğe bağlı)"
                  formatter={(value) => `₼ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/₼\s?|(,*)/g, '') || 0)}
                />
              </Form.Item>
            </Space>
          )}

          {/* Step 3: Loan Details */}
          {current === 3 && (
            <Space direction="vertical" size="middle" style={{ width: '100%' }}>
              <Form.Item name="amount" label="Kredit Məbləği (₼)" rules={[{ required: true, message: 'Məbləğ daxil edin' }]}>
                <InputNumber
                  min={500}
                  max={selectedType?.maxAmount || 100000}
                  step={500}
                  style={{ width: '100%' }}
                  size="large"
                  formatter={(value) => `₼ ${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                  parser={(value) => Number(value?.replace(/₼\s?|(,*)/g, '') || 0)}
                />
              </Form.Item>
              <Form.Item name="term" label="Müddət" rules={[{ required: true, message: 'Müddət seçin' }]}>
                <Radio.Group>
                  {[6, 12, 24, 36, 48, 60].map((m) => (
                    <Radio.Button key={m} value={m}>{m} ay</Radio.Button>
                  ))}
                </Radio.Group>
              </Form.Item>
              <Form.Item name="purpose" label="Kreditin məqsədi">
                <Input.TextArea rows={3} placeholder="Kreditin məqsədini yazın (isteğe bağlı)" />
              </Form.Item>
            </Space>
          )}

          {/* Step 4: Confirmation */}
          {current === 4 && (
            <Card style={{ background: token.colorPrimaryBg, border: `1px solid ${token.colorPrimary}` }}>
              <Title level={4} style={{ textAlign: 'center', marginBottom: 24 }}>Müraciət Xülasəsi</Title>
              <Row gutter={[16, 16]}>
                <Col span={12}>
                  <Text type="secondary">Kredit Növü</Text>
                  <div style={{ fontWeight: 600, fontSize: 15, color: selectedType?.color }}>{selectedType?.label}</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Məşğuliyyət</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{formValues?.employment}</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Kredit Məbləği</Text>
                  <div style={{ fontWeight: 600, fontSize: 18, color: token.colorPrimary }}>₼{formValues?.amount?.toLocaleString()}</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Müddət</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>{formValues?.term} ay</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">İllik Faiz</Text>
                  <div style={{ fontWeight: 600, fontSize: 15, color: token.colorWarning }}>{selectedType?.rate}%</div>
                </Col>
                <Col span={12}>
                  <Text type="secondary">Aylıq Gəlir</Text>
                  <div style={{ fontWeight: 600, fontSize: 15 }}>₼{formValues?.income?.toLocaleString()}</div>
                </Col>
              </Row>
              {formValues?.purpose && (
                <>
                  <Divider />
                  <Text type="secondary">Məqsəd</Text>
                  <Paragraph>{formValues.purpose}</Paragraph>
                </>
              )}
              <Divider />
              <div style={{ textAlign: 'center' }}>
                <Text type="secondary">Təxmini Aylıq Ödəniş</Text>
                <div style={{ fontSize: 24, fontWeight: 700, color: token.colorSuccess }}>
                  ₼{formValues?.amount && formValues?.term
                    ? ((formValues.amount * (1 + ((selectedType?.rate || 0) / 100) * (formValues.term / 12))) / formValues.term).toFixed(2)
                    : '0.00'}
                </div>
              </div>
            </Card>
          )}

          {/* Navigation */}
          <div style={{ marginTop: 32, display: 'flex', justifyContent: 'space-between' }}>
            <Button disabled={current === 0} onClick={() => setCurrent(current - 1)}>Geri</Button>
            <Space>
              {current < 4 ? (
                <Button
                  type="primary"
                  disabled={current === 0 && !loanType}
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
                <Button type="primary" loading={submitting} onClick={handleSubmit}>Müraciəti Göndər</Button>
              )}
            </Space>
          </div>
        </Form>
      </Card>
    </Space>
  );
}
