import FacebookLoginButton from '../../../../frontend/src/config/FacebookLoginButton';
import GoogleLoginButton from '../../../../frontend/src/config/GoogeLoginButton';

const buttonContainerStyle = {
  display: 'flex',
  flexDirection: 'row',
  gap: 8, // decreased from 16
  justifyContent: 'center',
  alignItems: 'center',
  margin: '8px 0',
};

const SocialAuth = () => {
  return (
    <div style={buttonContainerStyle}>
      <GoogleLoginButton />
      <FacebookLoginButton />
    </div>
  );
};

export default SocialAuth;