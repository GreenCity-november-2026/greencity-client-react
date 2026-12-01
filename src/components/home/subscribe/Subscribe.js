import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { useTranslation } from '../../../services/translation/TranslationService';
import NewsSubscriberService from '../../../services/news/NewsSubscriberService';
import './Subscribe.scss';

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const Subscribe = () => {
  const [email, setEmail] = useState('');
  const [emailTouched, setEmailTouched] = useState(false);
  const [status, setStatus] = useState('idle');
  const { t } = useTranslation();

  const emailValid = EMAIL_REGEX.test(email.trim());
  const registrationUrl = `${window.location.origin}/auth/sign-up`;

  const handleEmailChange = (e) => {
    setEmail(e.target.value);
    setEmailTouched(true);
    setStatus('idle');
  };

  const subscribeToNewsletter = async () => {
    setEmailTouched(true);
    if (!emailValid || status === 'loading') {
      return;
    }

    setStatus('loading');
    try {
      await NewsSubscriberService.subscribe(email.trim());
      setStatus('success');
      setEmail('');
      setEmailTouched(false);
    } catch (error) {
      const alreadySubscribed =
        error.response?.status === 400 && typeof error.response?.data?.message === 'string';
      setStatus(alreadySubscribed ? 'exists' : 'error');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      subscribeToNewsletter();
    }
  };

  const messages = {
    success: { text: 'homepage.subscription.success', className: 'success' },
    exists: { text: 'homepage.subscription.already-subscribed', className: 'error' },
    error: { text: 'homepage.subscription.error', className: 'error' }
  };
  const message = messages[status];

  return (
    <div id="subscribe">
      <div id="subscribe-wrapper">
        <div id="qr-code-wrapper">
          <QRCodeSVG
            value={registrationUrl}
            size={259}
            style={{ width: '100%', height: 'auto' }}
            role="img"
            aria-label={t('homepage.subscription.qr-alt')}
          />
        </div>
        <div id="form-wrapper">
          <h2>{t('homepage.subscription.caption')}</h2>
          <p>{t('homepage.subscription.content')}</p>
          <div className="form-input">
            <input
              type="email"
              value={email}
              onChange={handleEmailChange}
              onKeyDown={handleKeyDown}
              placeholder={t('homepage.subscription.placeholder')}
            />
            <p id="validation-error" className={!emailTouched || emailValid ? 'hidden' : 'visible'}>
              {t('homepage.subscription.validation-error')}
            </p>
            <button
              className={`primary-global-button btn ${status === 'loading' ? 'disabled' : ''}`}
              onClick={subscribeToNewsletter}
              disabled={status === 'loading'}
            >
              {t('homepage.subscription.button-subscribe')}
            </button>
          </div>
          {message && (
            <p className={`subscribe-message ${message.className}`} role="status">
              {t(message.text)}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Subscribe;
