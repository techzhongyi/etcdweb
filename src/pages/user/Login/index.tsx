import { LockOutlined, UserOutlined } from '@ant-design/icons';
import { Alert, message } from 'antd';
import React, { useState } from 'react';
import { LoginForm, ProFormText } from '@ant-design/pro-form';
import { history, useModel } from 'umi';
import { login } from '@/services/login/login';
import './index.less';
import { setStorage } from '@/utils/storage';
import loginLogo from '../../../../public/icons/loginLogo.png';
let enterPath = '/home';

const LoginMessage: React.FC<{ content: string }> = ({ content }) => (
  <Alert style={{ marginBottom: 24 }} message={content} type="error" showIcon />
);

const Login: React.FC = () => {
  const [, setSubmitting] = useState(false);
  const [userLoginState, setUserLoginState] = useState(0);
  const [userLoginMsg, setUserLoginMsg] = useState<any>('');
  const { setInitialState } = useModel('@@initialState');

  const fetchUserInfo = async (data: any) => {
    if (data) {
      await setInitialState((s) => ({
        ...s,
        currentUser: { ...data },
      }));
    }
  };

  const handleSubmit = async (values: API.LoginParams) => {
    setSubmitting(true);
    try {
      const {
        data: { token, extra },
        status,
        msg,
      } = await login({ ...values });
      if (status === 0) {
        message.success('登录成功！');
        setStorage('token', token);
        setStorage('p_secret', values.password);
        setStorage('user_info', extra);
        await fetchUserInfo(extra);
        if (!history) return;
        history.push(enterPath);
        return;
      } else if (status === 110) {
        message.warn(msg);
      } else {
        setUserLoginState(status);
        setUserLoginMsg(msg);
      }
    } catch (error) {
      message.error('登录失败，请重试！');
    }
    setSubmitting(false);
  };

  return (
    <div className="container">
      <div className="content">
        <div className="loginLogo">
          <img src={loginLogo} alt="logo" />
          <div className='logoText'>大禹</div>
        </div>
        <div className="main">
          <LoginForm
            onFinish={async (values) => {
              await handleSubmit(values as API.LoginParams);
            }}
            submitter={{
              searchConfig: { submitText: '登录' },
            }}
          >
            <div className="loginTitle">
              服务监控治理 <span className="cicd">CICD</span> 平台
            </div>
            {userLoginState !== 0 && <LoginMessage content={userLoginMsg} />}

            <div className="fieldLabel">账号</div>
            <ProFormText
              width="lg"
              name="username"
              placeholder="请输入账号"
              fieldProps={{
                autoFocus: true,
                size: 'large',
                prefix: <UserOutlined />,
              }}
              rules={[{ required: true, message: '请输入账号！' }]}
            />

            <div className="fieldLabel">密码</div>
            <ProFormText.Password
              width="lg"
              name="password"
              placeholder="请输入密码"
              fieldProps={{
                size: 'large',
                prefix: <LockOutlined />,
              }}
              rules={[{ required: true, message: '请输入密码！' }]}
            />
          </LoginForm>
        </div>
      </div>
    </div>
  );
};

export default Login;
