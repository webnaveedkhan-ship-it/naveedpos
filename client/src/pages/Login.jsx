import React from 'react';
import AuthPortal from './Auth/AuthPortal';

const Login = ({ defaultTab = 'login', isPrivateAdminRoute = false, ...props }) => {
  return <AuthPortal defaultTab={defaultTab} isPrivateAdminRoute={isPrivateAdminRoute} {...props} />;
};

export default Login;
